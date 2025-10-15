import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL 
} from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, storage, functions } from './firebase.client';
import { Project, Survey, Image, Prediction, Species } from './types';
import { parseEXIF } from './exif';

// API helper functions for client-side operations

export async function createProject(name: string, description?: string, userId?: string): Promise<string> {
  const projectData: Omit<Project, 'id'> = {
    name,
    description,
    createdAt: new Date(),
    members: userId ? [userId] : [],
  };
  
  const docRef = await addDoc(collection(db, 'projects'), projectData);
  return docRef.id;
}

export async function createSurvey(projectId: string, name: string, notes?: string): Promise<string> {
  const surveyData: Omit<Survey, 'id'> = {
    projectId,
    name,
    createdAt: new Date(),
    notes,
  };
  
  const docRef = await addDoc(collection(db, 'surveys'), surveyData);
  return docRef.id;
}

export async function uploadImage(
  surveyId: string, 
  file: File, 
  onProgress?: (progress: number) => void
): Promise<string> {
  // Generate unique filename
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const filename = `${timestamp}-${Math.random().toString(36).substring(2)}.${extension}`;
  const storagePath = `surveys/${surveyId}/images/${filename}`;
  
  // Upload to Firebase Storage
  const storageRef = ref(storage, storagePath);
  const uploadTask = uploadBytesResumable(storageRef, file);
  
  return new Promise((resolve, reject) => {
    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      (error) => {
        reject(error);
      },
      async () => {
        try {
          // Create image document in Firestore
          const imageData: Omit<Image, 'id'> = {
            surveyId,
            filename,
            storagePath,
            status: 'uploaded',
            createdAt: new Date(),
          };
          
          const docRef = await addDoc(collection(db, 'images'), imageData);
          
          // Trigger inference
          const requestInference = httpsCallable(functions, 'requestInference');
          await requestInference({ imageId: docRef.id });
          
          resolve(docRef.id);
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}

export async function getImageDownloadURL(storagePath: string): Promise<string> {
  const storageRef = ref(storage, storagePath);
  return getDownloadURL(storageRef);
}

export function subscribeToPredictions(imageId: string, callback: (prediction: Prediction | null) => void) {
  const docRef = doc(db, 'predictions', imageId);
  
  return onSnapshot(docRef, (doc) => {
    if (doc.exists()) {
      const data = doc.data();
      callback({
        imageId: doc.id,
        ...data,
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as Prediction);
    } else {
      callback(null);
    }
  });
}

export async function getProject(projectId: string): Promise<Project | null> {
  const docRef = doc(db, 'projects', projectId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate() || new Date(),
    } as Project;
  }
  
  return null;
}

export async function getSurveys(projectId: string): Promise<Survey[]> {
  const q = query(
    collection(db, 'surveys'),
    where('projectId', '==', projectId),
    orderBy('createdAt', 'desc')
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
  })) as Survey[];
}

export async function getImages(surveyId: string): Promise<Image[]> {
  const q = query(
    collection(db, 'images'),
    where('surveyId', '==', surveyId),
    orderBy('createdAt', 'desc')
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
  })) as Image[];
}

export async function getPredictions(surveyId: string): Promise<Prediction[]> {
  // Get all images for this survey first
  const images = await getImages(surveyId);
  const imageIds = images.map(img => img.id);
  
  if (imageIds.length === 0) return [];
  
  const q = query(
    collection(db, 'predictions'),
    where('imageId', 'in', imageIds)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    imageId: doc.id,
    ...doc.data(),
    updatedAt: doc.data().updatedAt?.toDate() || new Date(),
  })) as Prediction[];
}

export async function getProjects(userId: string): Promise<Project[]> {
  const q = query(
    collection(db, 'projects'),
    where('members', 'array-contains', userId)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate() || new Date(),
  })) as Project[];
}

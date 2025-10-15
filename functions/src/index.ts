/**
 * Firebase Cloud Functions for Pharos Vision
 * 
 * Functions:
 * - requestInference: Callable function to trigger image classification
 * - processImageQueue: HTTP function for batch processing
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { getFirestore } from 'firebase-admin/firestore';
import { runInference, runBatchInference } from './inference/run';

const db = getFirestore();

/**
 * Callable function to request inference on a single image
 * 
 * This function is called from the client after an image is uploaded.
 * It triggers the inference pipeline and returns immediately.
 */
export const requestInference = onCall(
  { 
    region: 'us-central1',
    timeoutSeconds: 60,
    memory: '1GiB'
  },
  async (request) => {
    const { imageId } = request.data;
    
    if (!imageId) {
      throw new HttpsError('invalid-argument', 'imageId is required');
    }
    
    console.log(`Inference requested for image: ${imageId}`);
    
    try {
      // Verify image exists
      const imageDoc = await db.collection('images').doc(imageId).get();
      
      if (!imageDoc.exists) {
        throw new HttpsError('not-found', `Image ${imageId} not found`);
      }
      
      const imageData = imageDoc.data();
      if (!imageData) {
        throw new HttpsError('internal', `Image data is null for ${imageId}`);
      }
      
      // Check if already processing or done
      if (imageData.status === 'processing') {
        console.log(`Image ${imageId} is already being processed`);
        return { message: 'Already processing', imageId };
      }
      
      if (imageData.status === 'done') {
        console.log(`Image ${imageId} is already processed`);
        return { message: 'Already processed', imageId };
      }
      
      // Set status to processing
      await db.collection('images').doc(imageId).update({
        status: 'processing',
        updatedAt: new Date(),
      });
      
      // Run inference asynchronously
      runInference(imageId).catch(error => {
        console.error(`Async inference failed for ${imageId}:`, error);
      });
      
      return { message: 'Inference started', imageId };
      
    } catch (error) {
      console.error(`Failed to start inference for ${imageId}:`, error);
      
      // Update image status to error
      try {
        await db.collection('images').doc(imageId).update({
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
          updatedAt: new Date(),
        });
      } catch (updateError) {
        console.error(`Failed to update image status:`, updateError);
      }
      
      throw error;
    }
  }
);

/**
 * HTTP function for batch processing images
 * 
 * This can be called directly or scheduled to process multiple images.
 */
export const processImageQueue = onCall(
  {
    region: 'us-central1',
    timeoutSeconds: 540, // 9 minutes max
    memory: '2GiB'
  },
  async (request) => {
    const { surveyId, limit = 10 } = request.data;
    
    console.log(`Processing image queue for survey: ${surveyId}, limit: ${limit}`);
    
    try {
      // Get images that need processing
      const imagesQuery = await db
        .collection('images')
        .where('surveyId', '==', surveyId)
        .where('status', '==', 'uploaded')
        .limit(limit)
        .get();
      
      if (imagesQuery.empty) {
        return { message: 'No images to process', processedCount: 0 };
      }
      
      const imageIds = imagesQuery.docs.map(doc => doc.id);
      console.log(`Found ${imageIds.length} images to process`);
      
      // Process images
      const results = await runBatchInference(imageIds);
      
      const successCount = results.filter(r => r.success).length;
      const errorCount = results.filter(r => !r.success).length;
      
      return {
        message: 'Batch processing complete',
        processedCount: imageIds.length,
        successCount,
        errorCount,
        results: results.map((result, index) => ({
          imageId: imageIds[index],
          success: result.success,
          error: result.error,
        })),
      };
      
    } catch (error) {
      console.error('Batch processing failed:', error);
      throw new HttpsError('internal', `Batch processing failed: ${error}`);
    }
  }
);

/**
 * Firestore trigger for automatic processing
 * 
 * This function automatically processes images when they are uploaded.
 * It's disabled by default to give users control over when to process.
 */
export const autoProcessImages = onDocumentCreated(
  {
    document: 'images/{imageId}',
    region: 'us-central1'
  },
  async (event) => {
    const imageId = event.params.imageId;
    const imageData = event.data?.data();
    
    if (!imageData) {
      console.error(`No data found for image ${imageId}`);
      return;
    }
    
    // Only auto-process if explicitly enabled (you can add a flag to the image document)
    if (!imageData.autoProcess) {
      console.log(`Auto-processing disabled for image ${imageId}`);
      return;
    }
    
    console.log(`Auto-processing image: ${imageId}`);
    
    try {
      // Set status to processing
      await db.collection('images').doc(imageId).update({
        status: 'processing',
        updatedAt: new Date(),
      });
      
      // Run inference
      await runInference(imageId);
      
    } catch (error) {
      console.error(`Auto-processing failed for ${imageId}:`, error);
    }
  }
);

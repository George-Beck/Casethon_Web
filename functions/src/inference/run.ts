/**
 * Inference Runner
 * 
 * Handles the complete inference pipeline:
 * 1. Download image from Storage
 * 2. Run classification model
 * 3. Save results to Firestore
 */

import { Storage } from '@google-cloud/storage';
import { getFirestore } from 'firebase-admin/firestore';
import { predict, validateImageBuffer } from './model';

const storage = new Storage();
const db = getFirestore();

export interface InferenceResult {
  success: boolean;
  error?: string;
  prediction?: {
    topClass: string;
    topProb: number;
    probs: Record<string, number>;
    runtimeMs: number;
    model: string;
  };
}

/**
 * Run inference on an image
 * 
 * @param imageId - Firestore document ID of the image
 * @returns Inference result
 */
export async function runInference(imageId: string): Promise<InferenceResult> {
  try {
    console.log(`Starting inference for image: ${imageId}`);
    
    // Get image document from Firestore
    const imageDoc = await db.collection('images').doc(imageId).get();
    
    if (!imageDoc.exists) {
      throw new Error(`Image document ${imageId} not found`);
    }
    
    const imageData = imageDoc.data();
    if (!imageData) {
      throw new Error(`Image data is null for ${imageId}`);
    }
    
    const { storagePath, surveyId } = imageData;
    
    if (!storagePath) {
      throw new Error(`Storage path not found for image ${imageId}`);
    }
    
    console.log(`Downloading image from: ${storagePath}`);
    
    // Download image from Storage
    const bucket = storage.bucket();
    const file = bucket.file(storagePath);
    
    const [imageBuffer] = await file.download();
    
    // Validate image
    if (!validateImageBuffer(imageBuffer)) {
      throw new Error(`Invalid image format for ${imageId}`);
    }
    
    console.log(`Running inference on image ${imageId} (${imageBuffer.length} bytes)`);
    
    // Run prediction
    const prediction = await predict(imageBuffer);
    
    console.log(`Prediction complete for ${imageId}: ${prediction.topClass} (${(prediction.topProb * 100).toFixed(1)}%)`);
    
    // Save prediction to Firestore
    const predictionData = {
      imageId,
      surveyId,
      model: prediction.model,
      topClass: prediction.topClass,
      topProb: prediction.topProb,
      probs: prediction.probs,
      runtimeMs: prediction.runtimeMs,
      updatedAt: new Date(),
    };
    
    await db.collection('predictions').doc(imageId).set(predictionData);
    
    // Update image status
    await db.collection('images').doc(imageId).update({
      status: 'done',
      updatedAt: new Date(),
    });
    
    console.log(`Successfully processed image ${imageId}`);
    
    return {
      success: true,
      prediction,
    };
    
  } catch (error) {
    console.error(`Inference failed for image ${imageId}:`, error);
    
    // Update image status to error
    try {
      await db.collection('images').doc(imageId).update({
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: new Date(),
      });
    } catch (updateError) {
      console.error(`Failed to update image status for ${imageId}:`, updateError);
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Process multiple images in batch
 * 
 * @param imageIds - Array of image IDs to process
 * @returns Array of inference results
 */
export async function runBatchInference(imageIds: string[]): Promise<InferenceResult[]> {
  console.log(`Starting batch inference for ${imageIds.length} images`);
  
  const results: InferenceResult[] = [];
  
  // Process images in parallel (with concurrency limit)
  const concurrencyLimit = 5;
  const chunks = [];
  
  for (let i = 0; i < imageIds.length; i += concurrencyLimit) {
    chunks.push(imageIds.slice(i, i + concurrencyLimit));
  }
  
  for (const chunk of chunks) {
    const chunkPromises = chunk.map(imageId => runInference(imageId));
    const chunkResults = await Promise.all(chunkPromises);
    results.push(...chunkResults);
  }
  
  const successCount = results.filter(r => r.success).length;
  console.log(`Batch inference complete: ${successCount}/${imageIds.length} successful`);
  
  return results;
}

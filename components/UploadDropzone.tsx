'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadImage } from '@/lib/api';
import { parseEXIF } from '@/lib/exif';
import { UploadProgress } from '@/lib/types';

interface UploadDropzoneProps {
  surveyId: string;
  onUploadComplete: (imageId: string) => void;
}

export function UploadDropzone({ surveyId, onUploadComplete }: UploadDropzoneProps) {
  const [uploads, setUploads] = useState<Map<string, UploadProgress>>(new Map());

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
      const uploadId = `${file.name}-${Date.now()}`;
      
      // Initialize upload state
      setUploads(prev => new Map(prev).set(uploadId, {
        file,
        progress: 0,
        status: 'uploading'
      }));

      try {
        // Parse EXIF data
        const exif = await parseEXIF(file);
        
        // Upload image
        const imageId = await uploadImage(surveyId, file, (progress) => {
          setUploads(prev => {
            const newMap = new Map(prev);
            const upload = newMap.get(uploadId);
            if (upload) {
              newMap.set(uploadId, { ...upload, progress });
            }
            return newMap;
          });
        });

        // Mark as complete
        setUploads(prev => {
          const newMap = new Map(prev);
          const upload = newMap.get(uploadId);
          if (upload) {
            newMap.set(uploadId, { ...upload, status: 'done' });
          }
          return newMap;
        });

        onUploadComplete(imageId);
        
        // Remove from state after delay
        setTimeout(() => {
          setUploads(prev => {
            const newMap = new Map(prev);
            newMap.delete(uploadId);
            return newMap;
          });
        }, 3000);

      } catch (error) {
        console.error('Upload failed:', error);
        setUploads(prev => {
          const newMap = new Map(prev);
          const upload = newMap.get(uploadId);
          if (upload) {
            newMap.set(uploadId, { 
              ...upload, 
              status: 'error',
              error: error instanceof Error ? error.message : 'Upload failed'
            });
          }
          return newMap;
        });
      }
    }
  }, [surveyId, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.tiff', '.bmp']
    },
    multiple: true
  });

  const removeUpload = (uploadId: string) => {
    setUploads(prev => {
      const newMap = new Map(prev);
      newMap.delete(uploadId);
      return newMap;
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive 
                ? 'border-ocean-500 bg-ocean-50' 
                : 'border-muted-foreground/25 hover:border-ocean-400 hover:bg-ocean-50/50'
              }
            `}
          >
            <input {...getInputProps()} />
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? 'Drop images here' : 'Upload underwater photos'}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Drag & drop images or click to select files
            </p>
            <p className="text-xs text-muted-foreground">
              Supports JPG, PNG, TIFF, BMP • Max 50MB per file
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Upload Progress */}
      {uploads.size > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-medium mb-3">Uploading Images</h3>
            <div className="space-y-3">
              {Array.from(uploads.entries()).map(([uploadId, upload]) => (
                <div key={uploadId} className="flex items-center space-x-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium truncate">
                        {upload.file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(upload.file.size)}
                      </p>
                    </div>
                    
                    {upload.status === 'uploading' && (
                      <Progress value={upload.progress} className="h-2" />
                    )}
                    
                    {upload.status === 'done' && (
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">Upload complete</span>
                      </div>
                    )}
                    
                    {upload.status === 'error' && (
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <span className="text-sm text-red-600">{upload.error}</span>
                      </div>
                    )}
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeUpload(uploadId)}
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Image, Image as ImageIcon, Loader2 } from 'lucide-react';
import { getImageDownloadURL } from '@/lib/api';
import { Image as ImageType, Prediction } from '@/lib/types';
import { ProbabilityBars } from './ProbabilityBars';

interface ImageCardProps {
  image: ImageType;
  prediction?: Prediction | null;
}

export function ImageCard({ image, prediction }: ImageCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadImage = async () => {
      try {
        setLoading(true);
        const url = await getImageDownloadURL(image.storagePath);
        setImageUrl(url);
        setError(null);
      } catch (err) {
        console.error('Failed to load image:', err);
        setError('Failed to load image');
      } finally {
        setLoading(false);
      }
    };

    loadImage();
  }, [image.storagePath]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-square relative bg-muted">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
            <ImageIcon className="h-12 w-12 mb-2" />
            <span className="text-sm">Failed to load</span>
          </div>
        )}
        
        {imageUrl && !loading && (
          <img
            src={imageUrl}
            alt={image.filename}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}
        
        <div className="absolute top-2 right-2">
          <Badge className={getStatusColor(image.status)}>
            {image.status}
          </Badge>
        </div>
        
        {prediction && (
          <div className="absolute top-2 left-2">
            <Badge variant="secondary" className="bg-white/90 text-black">
              {prediction.topClass} ({Math.round(prediction.topProb * 100)}%)
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-medium text-sm truncate" title={image.filename}>
              {image.filename}
            </h3>
            <p className="text-xs text-muted-foreground">
              {formatDate(image.createdAt)}
            </p>
          </div>
          
          {prediction && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Classification</span>
                <span className="text-xs text-muted-foreground">
                  {prediction.runtimeMs}ms
                </span>
              </div>
              <ProbabilityBars 
                probs={prediction.probs} 
                topClass={prediction.topClass}
              />
            </div>
          )}
          
          {image.status === 'processing' && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Processing...</span>
            </div>
          )}
          
          {image.status === 'error' && (
            <div className="text-sm text-red-600">
              Processing failed
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

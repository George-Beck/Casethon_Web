'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProject, getSurveys, getImages, getPredictions } from '@/lib/api';
import { ProjectHeader } from '@/components/ProjectHeader';
import { ImageCard } from '@/components/ImageCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, AlertTriangle, Filter } from 'lucide-react';
import { useState } from 'react';

export default function ReviewPage() {
  const params = useParams();
  const projectId = params.id as string;
  const surveyId = params.sid as string;
  const [filter, setFilter] = useState<'all' | 'high-confidence' | 'low-confidence' | 'disputed'>('all');

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
    enabled: !!projectId,
  });

  const { data: surveys = [] } = useQuery({
    queryKey: ['surveys', projectId],
    queryFn: () => getSurveys(projectId),
    enabled: !!projectId,
  });

  const { data: images = [] } = useQuery({
    queryKey: ['images', surveyId],
    queryFn: () => getImages(surveyId),
    enabled: !!surveyId,
  });

  const { data: predictions = [] } = useQuery({
    queryKey: ['predictions', surveyId],
    queryFn: () => getPredictions(surveyId),
    enabled: !!surveyId,
  });

  const survey = surveys.find(s => s.id === surveyId);

  // Create a map of predictions by image ID
  const predictionMap = new Map(predictions.map(p => [p.imageId, p]));

  // Combine images with their predictions
  const imagesWithPredictions = images
    .filter(img => img.status === 'done')
    .map(img => ({
      image: img,
      prediction: predictionMap.get(img.id)
    }))
    .filter(item => item.prediction);

  // Filter based on confidence levels
  const filteredImages = imagesWithPredictions.filter(({ prediction }) => {
    if (!prediction) return false;
    
    switch (filter) {
      case 'high-confidence':
        return prediction.topProb >= 0.8;
      case 'low-confidence':
        return prediction.topProb < 0.8;
      case 'disputed':
        // Images where the top two predictions are close
        const sortedProbs = Object.values(prediction.probs).sort((a, b) => b - a);
        return sortedProbs[0] - sortedProbs[1] < 0.3;
      default:
        return true;
    }
  });

  // Calculate review stats
  const stats = {
    total: imagesWithPredictions.length,
    highConfidence: imagesWithPredictions.filter(({ prediction }) => 
      prediction && prediction.topProb >= 0.8
    ).length,
    lowConfidence: imagesWithPredictions.filter(({ prediction }) => 
      prediction && prediction.topProb < 0.8
    ).length,
    disputed: imagesWithPredictions.filter(({ prediction }) => {
      if (!prediction) return false;
      const sortedProbs = Object.values(prediction.probs).sort((a, b) => b - a);
      return sortedProbs[0] - sortedProbs[1] < 0.3;
    }).length,
  };

  if (!project || !survey) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">Survey not found</h3>
            <p className="text-muted-foreground">
              The survey you're looking for doesn't exist or you don't have access to it.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <ProjectHeader survey={survey} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Review & Quality Control</h2>
            <p className="text-muted-foreground">
              Review AI classifications and identify images that may need manual verification
            </p>
          </div>

          {/* Review Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Total Processed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.highConfidence}</div>
                <div className="text-sm text-muted-foreground">High Confidence</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.lowConfidence}</div>
                <div className="text-sm text-muted-foreground">Low Confidence</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{stats.disputed}</div>
                <div className="text-sm text-muted-foreground">Needs Review</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-3 py-1 border border-input rounded-md text-sm"
            >
              <option value="all">All Classifications</option>
              <option value="high-confidence">High Confidence (≥80%)</option>
              <option value="low-confidence">Low Confidence (<80%)</option>
              <option value="disputed">Needs Review (Close Calls)</option>
            </select>
          </div>

          {/* Review Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle>Review Guidelines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium">High Confidence</h4>
                    <p className="text-sm text-muted-foreground">
                      AI predictions with ≥80% confidence. Usually accurate and can be trusted.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium">Low Confidence</h4>
                    <p className="text-sm text-muted-foreground">
                      Predictions with <80% confidence. May need manual verification.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium">Disputed Cases</h4>
                    <p className="text-sm text-muted-foreground">
                      When top predictions are close. Requires expert review.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Images Grid */}
          {filteredImages.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <h3 className="text-lg font-medium mb-2">No images to review</h3>
                <p className="text-muted-foreground">
                  {filter === 'all' 
                    ? 'No processed images found in this survey.'
                    : `No images match the "${filter}" filter.`
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredImages.map(({ image, prediction }) => (
                <div key={image.id} className="relative">
                  <ImageCard 
                    image={image}
                    prediction={prediction}
                  />
                  {/* Review Actions */}
                  <div className="mt-2 flex space-x-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="flex-1"
                    >
                      Approve
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="flex-1"
                    >
                      Correct
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

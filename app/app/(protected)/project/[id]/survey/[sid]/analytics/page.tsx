'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProject, getSurveys, getPredictions } from '@/lib/api';
import { ProjectHeader } from '@/components/ProjectHeader';
import { ChartsPanel } from '@/components/ChartsPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, BarChart3, TrendingUp, Clock, Target } from 'lucide-react';

export default function AnalyticsPage() {
  const params = useParams();
  const projectId = params.id as string;
  const surveyId = params.sid as string;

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

  const { data: predictions = [], isLoading } = useQuery({
    queryKey: ['predictions', surveyId],
    queryFn: () => getPredictions(surveyId),
    enabled: !!surveyId,
  });

  const survey = surveys.find(s => s.id === surveyId);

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
            <h2 className="text-2xl font-bold mb-2">Analytics Dashboard</h2>
            <p className="text-muted-foreground">
              Comprehensive analysis of your benthic survey data
            </p>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-ocean-600 mx-auto mb-4" />
                <p className="text-muted-foreground">Loading analytics...</p>
              </div>
            </div>
          ) : (
            <ChartsPanel predictions={predictions} />
          )}

          {/* Additional Insights */}
          {predictions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Species Diversity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">
                    {new Set(predictions.map(p => p.topClass)).size}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Unique species detected out of 7 possible
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Confidence Score</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">
                    {Math.round((predictions.reduce((sum, p) => sum + p.topProb, 0) / predictions.length) * 100)}%
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Average classification confidence
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Processing Speed</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">
                    {Math.round(predictions.reduce((sum, p) => sum + p.runtimeMs, 0) / predictions.length)}ms
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Average processing time per image
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Model Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Model Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Classification Model</h4>
                  <p className="text-sm text-muted-foreground">
                    Currently using a stub model for demonstration. 
                    In production, this would be a trained YOLO model optimized for benthic species detection.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Species Classes</h4>
                  <div className="flex flex-wrap gap-1">
                    {['Scallop', 'Roundfish', 'Crab', 'Whelk', 'Skate', 'Flatfish', 'Eel'].map((species) => (
                      <span 
                        key={species}
                        className="px-2 py-1 bg-ocean-100 text-ocean-800 rounded-md text-xs"
                      >
                        {species}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

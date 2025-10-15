'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProject, getSurveys } from '@/lib/api';
import { ProjectHeader } from '@/components/ProjectHeader';
import { UploadDropzone } from '@/components/UploadDropzone';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Image as ImageIcon, Zap, Shield } from 'lucide-react';

export default function UploadPage() {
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

  const survey = surveys.find(s => s.id === surveyId);

  const handleUploadComplete = (imageId: string) => {
    console.log('Upload completed:', imageId);
    // TODO: Refresh gallery or show success message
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
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Upload Section */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Upload Images</h2>
            <UploadDropzone 
              surveyId={surveyId}
              onUploadComplete={handleUploadComplete}
            />
          </div>

          {/* Upload Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="h-5 w-5" />
                <span>Upload Guidelines</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-start space-x-3">
                  <ImageIcon className="h-5 w-5 text-ocean-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium">Image Quality</h4>
                    <p className="text-sm text-muted-foreground">
                      Use clear, well-lit underwater photos for best classification accuracy
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Zap className="h-5 w-5 text-ocean-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium">Fast Processing</h4>
                    <p className="text-sm text-muted-foreground">
                      Images are processed automatically using AI within seconds
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Shield className="h-5 w-5 text-ocean-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium">Secure Storage</h4>
                    <p className="text-sm text-muted-foreground">
                      All images are securely stored and processed in the cloud
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Supported Species</h4>
                <div className="flex flex-wrap gap-2">
                  {['Scallop', 'Roundfish', 'Crab', 'Whelk', 'Skate', 'Flatfish', 'Eel'].map((species) => (
                    <span 
                      key={species}
                      className="px-2 py-1 bg-ocean-100 text-ocean-800 rounded-md text-sm"
                    >
                      {species}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Technical Details */}
          <Card>
            <CardHeader>
              <CardTitle>Technical Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Supported Formats</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• JPEG (.jpg, .jpeg)</li>
                    <li>• PNG (.png)</li>
                    <li>• TIFF (.tiff, .tif)</li>
                    <li>• BMP (.bmp)</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">File Requirements</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Maximum file size: 50MB</li>
                    <li>• Minimum resolution: 224x224 pixels</li>
                    <li>• Recommended: 1024x1024 or higher</li>
                    <li>• Multiple files supported</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

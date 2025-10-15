'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProject, getSurveys, getImages } from '@/lib/api';
import { ProjectHeader } from '@/components/ProjectHeader';
import { ImageCard } from '@/components/ImageCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Image as ImageIcon, Filter, Grid, List } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

export default function GalleryPage() {
  const params = useParams();
  const projectId = params.id as string;
  const surveyId = params.sid as string;
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'done' | 'processing' | 'error'>('all');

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

  const { data: images = [], isLoading } = useQuery({
    queryKey: ['images', surveyId],
    queryFn: () => getImages(surveyId),
    enabled: !!surveyId,
  });

  const survey = surveys.find(s => s.id === surveyId);

  // Filter images based on status
  const filteredImages = images.filter(image => {
    if (filter === 'all') return true;
    return image.status === filter;
  });

  // Group images by status for stats
  const stats = {
    total: images.length,
    done: images.filter(img => img.status === 'done').length,
    processing: images.filter(img => img.status === 'processing').length,
    error: images.filter(img => img.status === 'error').length,
    uploaded: images.filter(img => img.status === 'uploaded').length,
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
          {/* Header and Controls */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Image Gallery</h2>
              <p className="text-muted-foreground">
                {stats.total} image{stats.total !== 1 ? 's' : ''} in this survey
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Link href={`/app/project/${projectId}/survey/${surveyId}/upload`}>
                <Button className="ocean-gradient">
                  Upload More Images
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.done}</div>
                <div className="text-sm text-muted-foreground">Processed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.processing}</div>
                <div className="text-sm text-muted-foreground">Processing</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-600">{stats.uploaded}</div>
                <div className="text-sm text-muted-foreground">Uploaded</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{stats.error}</div>
                <div className="text-sm text-muted-foreground">Errors</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters and View Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-3 py-1 border border-input rounded-md text-sm"
              >
                <option value="all">All Images</option>
                <option value="done">Processed</option>
                <option value="processing">Processing</option>
                <option value="uploaded">Uploaded</option>
                <option value="error">Errors</option>
              </select>
            </div>

            <div className="flex items-center space-x-1 border border-input rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Images Grid/List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-ocean-600 mx-auto mb-4" />
                <p className="text-muted-foreground">Loading images...</p>
              </div>
            </div>
          ) : filteredImages.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {filter === 'all' ? 'No images yet' : `No ${filter} images`}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {filter === 'all' 
                    ? 'Upload some images to get started with your benthic survey.'
                    : `No images with status "${filter}" found.`
                  }
                </p>
                {filter === 'all' && (
                  <Link href={`/app/project/${projectId}/survey/${surveyId}/upload`}>
                    <Button className="ocean-gradient">
                      Upload Images
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className={
              viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'
                : 'space-y-4'
            }>
              {filteredImages.map((image) => (
                <ImageCard 
                  key={image.id} 
                  image={image}
                  prediction={null} // TODO: Load predictions for each image
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

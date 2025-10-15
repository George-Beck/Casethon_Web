'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProject, getSurveys } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, FolderOpen, Calendar, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [surveyName, setSurveyName] = useState('');
  const [surveyNotes, setSurveyNotes] = useState('');

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => getProject(projectId),
    enabled: !!projectId,
  });

  const { data: surveys = [], isLoading: surveysLoading, refetch } = useQuery({
    queryKey: ['surveys', projectId],
    queryFn: () => getSurveys(projectId),
    enabled: !!projectId,
  });

  const handleCreateSurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!surveyName.trim()) return;

    try {
      // TODO: Implement createSurvey API call
      console.log('Creating survey:', { projectId, name: surveyName, notes: surveyNotes });
      setSurveyName('');
      setSurveyNotes('');
      setShowCreateForm(false);
      refetch();
    } catch (error) {
      console.error('Failed to create survey:', error);
    }
  };

  if (projectLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ocean-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading project...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">Project not found</h3>
            <p className="text-muted-foreground mb-4">
              The project you're looking for doesn't exist or you don't have access to it.
            </p>
            <Link href="/app">
              <Button variant="outline">Back to Projects</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold ocean-text">{project.name}</h1>
          <p className="text-muted-foreground">
            {project.description || 'No description provided'}
          </p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(true)}
          className="ocean-gradient"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Survey
        </Button>
      </div>

      {/* Create Survey Form */}
      {showCreateForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Survey</CardTitle>
            <CardDescription>
              Start a new benthic survey within this project
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSurvey} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Survey Name</label>
                <input
                  type="text"
                  value={surveyName}
                  onChange={(e) => setSurveyName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Enter survey name"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Notes (Optional)</label>
                <textarea
                  value={surveyNotes}
                  onChange={(e) => setSurveyNotes(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Survey location, date, or other notes"
                  rows={3}
                />
              </div>
              <div className="flex space-x-2">
                <Button type="submit" disabled={!surveyName.trim()}>
                  Create Survey
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Surveys Grid */}
      {surveysLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ocean-600"></div>
        </div>
      ) : surveys.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No surveys yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first survey to start collecting benthic data
            </p>
            <Button 
              onClick={() => setShowCreateForm(true)}
              className="ocean-gradient"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Survey
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {surveys.map((survey) => (
            <Card key={survey.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{survey.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </CardTitle>
                <CardDescription>
                  {survey.notes || 'No notes provided'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Created {new Date(survey.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4" />
                    <span>0 images processed</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Link href={`/app/project/${projectId}/survey/${survey.id}/gallery`}>
                    <Button variant="outline" className="w-full">
                      View Survey
                    </Button>
                  </Link>
                  <Link href={`/app/project/${projectId}/survey/${survey.id}/upload`}>
                    <Button className="w-full ocean-gradient">
                      Upload Images
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Project Info */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium mb-2">Project Name</h4>
              <p className="text-sm text-muted-foreground">{project.name}</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Created</h4>
              <p className="text-sm text-muted-foreground">
                {new Date(project.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Surveys</h4>
              <p className="text-sm text-muted-foreground">{surveys.length} survey{surveys.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

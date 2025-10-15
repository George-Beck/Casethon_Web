'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { getProject, getSurveys, getPredictions } from '@/lib/api';
import { ProjectHeader } from '@/components/ProjectHeader';
import { ExportButtons } from '@/components/ExportButtons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Settings, Download, Trash2, Save, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const params = useParams();
  const projectId = params.id as string;
  const surveyId = params.sid as string;
  const [surveyName, setSurveyName] = useState('');
  const [surveyNotes, setSurveyNotes] = useState('');
  const [isEditing, setIsEditing] = useState(false);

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

  const { data: predictions = [] } = useQuery({
    queryKey: ['predictions', surveyId],
    queryFn: () => getPredictions(surveyId),
    enabled: !!surveyId,
  });

  const survey = surveys.find(s => s.id === surveyId);

  // Initialize form data when survey loads
  useState(() => {
    if (survey) {
      setSurveyName(survey.name);
      setSurveyNotes(survey.notes || '');
    }
  });

  const handleSaveSurvey = async () => {
    if (!survey) return;

    try {
      // TODO: Implement updateSurvey API call
      console.log('Updating survey:', {
        surveyId,
        name: surveyName,
        notes: surveyNotes
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update survey:', error);
    }
  };

  const handleDeleteSurvey = async () => {
    if (!survey) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${survey.name}"? This action cannot be undone and will remove all associated images and predictions.`
    );

    if (confirmed) {
      try {
        // TODO: Implement deleteSurvey API call
        console.log('Deleting survey:', surveyId);
      } catch (error) {
        console.error('Failed to delete survey:', error);
      }
    }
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
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Survey Settings</h2>
            <p className="text-muted-foreground">
              Manage your survey configuration and export data
            </p>
          </div>

          {/* Survey Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Survey Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Survey Name</label>
                {isEditing ? (
                  <Input
                    value={surveyName}
                    onChange={(e) => setSurveyName(e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">{survey.name}</p>
                )}
              </div>
              
              <div>
                <label className="text-sm font-medium">Notes</label>
                {isEditing ? (
                  <Textarea
                    value={surveyNotes}
                    onChange={(e) => setSurveyNotes(e.target.value)}
                    className="mt-1"
                    rows={3}
                    placeholder="Survey location, methodology, or other notes"
                  />
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {survey.notes || 'No notes provided'}
                  </p>
                )}
              </div>

              <div className="flex space-x-2">
                {isEditing ? (
                  <>
                    <Button onClick={handleSaveSurvey}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        setSurveyName(survey.name);
                        setSurveyNotes(survey.notes || '');
                      }}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button 
                    variant="outline"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Survey
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Export Data */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="h-5 w-5" />
                <span>Export Data</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Download your survey data in various formats for analysis and reporting.
              </p>
              <ExportButtons 
                predictions={predictions}
                surveyName={survey.name}
              />
            </CardContent>
          </Card>

          {/* Survey Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Survey Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Created</h4>
                  <p className="text-sm text-muted-foreground">
                    {new Date(survey.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Total Predictions</h4>
                  <p className="text-sm text-muted-foreground">
                    {predictions.length} classification{predictions.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Project</h4>
                  <p className="text-sm text-muted-foreground">{project.name}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                <span>Danger Zone</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Delete Survey</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Permanently delete this survey and all associated data. This action cannot be undone.
                  </p>
                  <Button 
                    variant="destructive"
                    onClick={handleDeleteSurvey}
                    className="flex items-center space-x-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete Survey</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

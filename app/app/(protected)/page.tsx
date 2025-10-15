'use client';

import { useAuth } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, FolderOpen, Users, Calendar, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');

  const { data: projects = [], isLoading, refetch } = useQuery({
    queryKey: ['projects', user?.uid],
    queryFn: () => user ? getProjects(user.uid) : [],
    enabled: !!user,
  });

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !user) return;

    try {
      // TODO: Implement createProject API call
      console.log('Creating project:', { name: projectName, description: projectDescription });
      setProjectName('');
      setProjectDescription('');
      setShowCreateForm(false);
      refetch();
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ocean-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold ocean-text">My Projects</h1>
          <p className="text-muted-foreground">
            Manage your benthic survey projects and analyze results
          </p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(true)}
          className="ocean-gradient"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Create Project Form */}
      {showCreateForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Create New Project</CardTitle>
            <CardDescription>
              Start a new benthic survey project to organize your research
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Enter project name"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description (Optional)</label>
                <textarea
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Brief description of your project"
                  rows={3}
                />
              </div>
              <div className="flex space-x-2">
                <Button type="submit" disabled={!projectName.trim()}>
                  Create Project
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

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first project to start organizing your benthic surveys
            </p>
            <Button 
              onClick={() => setShowCreateForm(true)}
              className="ocean-gradient"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{project.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </CardTitle>
                <CardDescription>
                  {project.description || 'No description provided'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>{project.members.length} member{project.members.length !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <Link href={`/app/project/${project.id}`}>
                    <Button variant="outline" className="w-full">
                      View Project
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quick Start Guide */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>
            New to Pharos Vision? Follow these steps to begin your benthic classification project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-ocean-100 flex items-center justify-center mx-auto mb-3">
                <span className="text-ocean-600 font-bold">1</span>
              </div>
              <h3 className="font-medium mb-2">Create Project</h3>
              <p className="text-sm text-muted-foreground">
                Start by creating a new project to organize your benthic surveys
              </p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-ocean-100 flex items-center justify-center mx-auto mb-3">
                <span className="text-ocean-600 font-bold">2</span>
              </div>
              <h3 className="font-medium mb-2">Upload Images</h3>
              <p className="text-sm text-muted-foreground">
                Drag and drop your underwater photos for AI-powered classification
              </p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-ocean-100 flex items-center justify-center mx-auto mb-3">
                <span className="text-ocean-600 font-bold">3</span>
              </div>
              <h3 className="font-medium mb-2">Analyze Results</h3>
              <p className="text-sm text-muted-foreground">
                View species composition, export data, and generate reports
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

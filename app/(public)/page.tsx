'use client';

import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Brain, BarChart3, Download, Shield, Zap } from 'lucide-react';

export default function LandingPage() {
  const { user, signInWithGoogle } = useAuth();
  const router = useRouter();

  const handleGetStarted = () => {
    if (user) {
      router.push('/app');
    } else {
      signInWithGoogle();
    }
  };

  const features = [
    {
      icon: Camera,
      title: 'Upload & Classify',
      description: 'Drag and drop underwater photos for instant species classification'
    },
    {
      icon: Brain,
      title: 'AI-Powered',
      description: 'Advanced YOLO model trained on marine species for accurate detection'
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'Visualize species composition and trends with interactive charts'
    },
    {
      icon: Download,
      title: 'Export Data',
      description: 'Download results as CSV or JSON for further analysis'
    },
    {
      icon: Shield,
      title: 'Secure',
      description: 'Enterprise-grade security with Firebase authentication'
    },
    {
      icon: Zap,
      title: 'Fast Processing',
      description: 'Real-time inference with optimized cloud functions'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 via-teal-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-ocean-500 to-teal-500 flex items-center justify-center">
              <span className="text-sm font-bold text-white">P</span>
            </div>
            <span className="text-xl font-bold ocean-text">Pharos Vision</span>
          </div>
          <Button onClick={handleGetStarted} className="ocean-gradient">
            {user ? 'Go to Dashboard' : 'Get Started'}
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold mb-6 ocean-text">
            Benthic Image Classification
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Professional underwater photo analysis for marine research. 
            Upload, classify, and analyze benthic species with AI-powered precision.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleGetStarted}
              size="lg"
              className="ocean-gradient text-lg px-8 py-6"
            >
              {user ? 'Access Dashboard' : 'Sign in with Google'}
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="text-lg px-8 py-6"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4 ocean-text">
            Everything You Need for Marine Research
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From data collection to analysis, Pharos Vision streamlines your benthic survey workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-gradient-to-r from-ocean-500 to-teal-500 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Species Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4 ocean-text">
            Classify 7 Marine Species
          </h2>
          <p className="text-lg text-muted-foreground">
            Our AI model recognizes common benthic organisms with high accuracy.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {['Scallop', 'Roundfish', 'Crab', 'Whelk', 'Skate', 'Flatfish', 'Eel'].map((species, index) => (
            <Card key={species} className="text-center p-4 hover:shadow-md transition-shadow">
              <div className="text-2xl mb-2">
                {species === 'Scallop' && '🐚'}
                {species === 'Roundfish' && '🐟'}
                {species === 'Crab' && '🦀'}
                {species === 'Whelk' && '🐌'}
                {species === 'Skate' && '🐠'}
                {species === 'Flatfish' && '🐟'}
                {species === 'Eel' && '🐍'}
              </div>
              <h3 className="font-medium text-sm">{species}</h3>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-ocean-500 to-teal-500 text-white">
          <CardContent className="text-center py-12">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Start Your Research?
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Join marine researchers worldwide using Pharos Vision for benthic classification.
            </p>
            <Button 
              onClick={handleGetStarted}
              size="lg"
              variant="secondary"
              className="text-lg px-8 py-6"
            >
              {user ? 'Go to Dashboard' : 'Sign in with Google'}
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="h-6 w-6 rounded-full bg-gradient-to-r from-ocean-500 to-teal-500 flex items-center justify-center">
              <span className="text-xs font-bold text-white">P</span>
            </div>
            <span className="font-bold ocean-text">Pharos Vision</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Professional benthic image classification for marine research
          </p>
        </div>
      </footer>
    </div>
  );
}

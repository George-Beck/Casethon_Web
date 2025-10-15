'use client';

import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SignInPage() {
  const { user, loading, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/app');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ocean-50 to-teal-50">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-ocean-600" />
          <span className="text-lg text-ocean-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ocean-50 to-teal-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-ocean-600 mx-auto mb-4" />
          <p className="text-lg text-ocean-600">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Back to home link */}
        <div className="flex items-center">
          <Link 
            href="/"
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Sign in card */}
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-gradient-to-r from-ocean-500 to-teal-500 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">P</span>
            </div>
            <CardTitle className="ocean-text text-2xl">Welcome to Pharos Vision</CardTitle>
            <CardDescription>
              Sign in with your Google account to access the benthic classification platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={signInWithGoogle}
              className="w-full ocean-gradient hover:opacity-90"
              size="lg"
            >
              Sign in with Google
            </Button>
            
            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                By signing in, you agree to our terms of service and privacy policy.
              </p>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-medium mb-2">What you'll get access to:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Upload and classify underwater photos</li>
                <li>• AI-powered species detection</li>
                <li>• Analytics and data visualization</li>
                <li>• Export results as CSV or JSON</li>
                <li>• Secure cloud storage and processing</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

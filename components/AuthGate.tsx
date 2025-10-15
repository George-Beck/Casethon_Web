'use client';

import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface AuthGateProps {
  children: React.ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const { user, loading, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/signin');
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

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ocean-50 to-teal-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-gradient-to-r from-ocean-500 to-teal-500 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">P</span>
            </div>
            <CardTitle className="ocean-text text-2xl">Pharos Vision</CardTitle>
            <CardDescription>
              Benthic image classification for marine research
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
            <p className="text-xs text-center text-muted-foreground">
              Secure authentication powered by Firebase
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

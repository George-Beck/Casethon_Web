'use client';

import { AuthGate } from '@/components/AuthGate';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGate>
      <div className="min-h-screen bg-background">
        {children}
      </div>
    </AuthGate>
  );
}

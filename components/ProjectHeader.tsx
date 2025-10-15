'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePathname, useRouter } from 'next/navigation';
import { Survey } from '@/lib/types';

interface ProjectHeaderProps {
  survey: Survey;
}

const tabs = [
  { id: 'upload', label: 'Upload', path: 'upload' },
  { id: 'gallery', label: 'Gallery', path: 'gallery' },
  { id: 'analytics', label: 'Analytics', path: 'analytics' },
  { id: 'review', label: 'Review', path: 'review' },
  { id: 'settings', label: 'Settings', path: 'settings' },
];

export function ProjectHeader({ survey }: ProjectHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Extract current tab from pathname
  const currentTab = pathname.split('/').pop() || 'upload';

  const handleTabChange = (value: string) => {
    const basePath = pathname.split('/').slice(0, -1).join('/');
    router.push(`${basePath}/${value}`);
  };

  return (
    <div className="border-b bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="mb-4">
          <h1 className="text-2xl font-bold ocean-text">{survey.name}</h1>
          <p className="text-sm text-muted-foreground">
            Survey created {new Date(survey.createdAt).toLocaleDateString()}
          </p>
          {survey.notes && (
            <p className="text-sm text-muted-foreground mt-1">{survey.notes}</p>
          )}
        </div>
        
        <Tabs value={currentTab} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-5 lg:w-auto">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}


'use client';

import { PageHeader } from '@/components/page-header';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import dynamic from 'next/dynamic';

const initialProjectPipeline = [
    { id: 'scoping', title: 'Scoping' },
    { id: 'planning', title: 'Planning' },
    { id: 'executing', title: 'Executing' },
    { id: 'pending-qc', title: 'Pending QC' },
    { id: 'closing', title: 'Closing' },
    { id: 'completed', title: 'Completed' },
];

const ProjectsKanban = dynamic(() => import('@/components/kanban/projects-kanban-wrapper'), {
    ssr: false,
    loading: () => (
        <div className="flex gap-4 pb-4">
          {initialProjectPipeline.map((column) => (
             <KanbanColumn key={column.id} title={column.title} count={0} >
              <Card><CardHeader><CardTitle><div className="h-4 bg-muted rounded w-3/4 animate-pulse" /></CardTitle></CardHeader><CardContent><div className="space-y-2"><div className="h-4 bg-muted rounded w-full" /><div className="h-4 bg-muted rounded w-5/6" /></div></CardContent><CardFooter><div className="h-8 bg-muted rounded w-full" /></CardFooter></Card>
            </KanbanColumn>
          ))}
        </div>
    )
});

export default function ProjectsKanbanPage() {
    return (
      <>
        <PageHeader title="Projects" />
        <ProjectsKanban />
      </>
    );
}

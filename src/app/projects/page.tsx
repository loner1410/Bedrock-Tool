
'use client';

import { PageHeader } from '@/components/page-header';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import ProjectsKanbanWrapper from '@/components/kanban/projects-kanban-wrapper';

const initialProjectPipeline = [
    { id: 'scoping', title: 'Scoping' },
    { id: 'planning', title: 'Planning' },
    { id: 'executing', title: 'Executing' },
    { id: 'pending-qc', title: 'Pending QC' },
    { id: 'closing', title: 'Closing' },
    { id: 'completed', title: 'Completed' },
];

export default function ProjectsKanbanPage() {
    return (
      <>
        <PageHeader title="Projects" />
        <ProjectsKanbanWrapper />
      </>
    );
}

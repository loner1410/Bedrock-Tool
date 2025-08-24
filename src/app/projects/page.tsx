
'use client';

import { PageHeader } from '@/components/page-header';
import ProjectsKanbanWrapper from '@/components/kanban/projects-kanban-wrapper';

export default function ProjectsKanbanPage() {
    return (
      <>
        <PageHeader title="Projects" />
        <ProjectsKanbanWrapper />
      </>
    );
}

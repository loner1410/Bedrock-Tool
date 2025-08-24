
'use client';

import { PageHeader } from '@/components/page-header';
import SalesKanbanWrapper from '@/components/kanban/sales-kanban-wrapper';

export default function SalesKanbanPage() {
  return (
    <>
      <PageHeader title="Sales Pipeline" />
      <SalesKanbanWrapper />
    </>
  );
}

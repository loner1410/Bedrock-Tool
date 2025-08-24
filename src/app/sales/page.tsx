
'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import SalesKanbanWrapper from '@/components/kanban/sales-kanban-wrapper';

const initialSalesPipeline = [
    { id: 'proposal-sent', title: 'Proposal Sent' },
    { id: 'meet-scheduled', title: 'Meet Scheduled' },
    { id: 'proposal-development', title: 'Proposal Development' },
    { id: 'negotiation', title: 'Negotiation' },
    { id: 'closed-won', title: 'Closed Won' },
    { id: 'closed-lost', title: 'Closed Lost' },
];

export default function SalesKanbanPage() {
  return (
    <>
      <PageHeader title="Sales Pipeline" />
      <SalesKanbanWrapper />
    </>
  );
}

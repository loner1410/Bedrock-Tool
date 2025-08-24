
'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import dynamic from 'next/dynamic';
import { KanbanColumn } from '@/components/kanban/kanban-column';

const initialSalesPipeline = [
    { id: 'proposal-sent', title: 'Proposal Sent' },
    { id: 'meet-scheduled', title: 'Meet Scheduled' },
    { id: 'proposal-development', title: 'Proposal Development' },
    { id: 'negotiation', title: 'Negotiation' },
    { id: 'closed-won', title: 'Closed Won' },
    { id: 'closed-lost', title: 'Closed Lost' },
];

const SalesKanban = dynamic(() => import('@/components/kanban/sales-kanban-wrapper'), {
    ssr: false,
    loading: () => (
        <div className="flex gap-4 pb-4">
            {initialSalesPipeline.map((column) => (
                <KanbanColumn key={column.id} title={column.title} count={0}>
                    <Card><CardHeader><CardTitle><div className="h-4 bg-muted rounded w-3/4 animate-pulse" /></CardTitle></CardHeader><CardContent><div className="space-y-2"><div className="h-4 bg-muted rounded w-full" /><div className="h-4 bg-muted rounded w-5/6" /></div></CardContent><CardFooter><div className="h-8 bg-muted rounded w-full" /></CardFooter></Card>
                </KanbanColumn>
            ))}
        </div>
    )
});

export default function SalesKanbanPage() {
  return (
    <>
        <PageHeader title="Sales Pipeline" />
        <SalesKanban />
    </>
  );
}

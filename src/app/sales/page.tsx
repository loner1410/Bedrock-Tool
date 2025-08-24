
'use client';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import dynamic from 'next/dynamic';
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
        <SalesKanbanWrapper
            loadingSkeleton={
                <div className="flex gap-4 pb-4">
                    {initialSalesPipeline.map((column) => (
                        <div key={column.id} className="flex flex-col w-80 shrink-0">
                            <div className="flex items-center justify-between p-2 mb-2">
                                <h2 className="font-semibold">{column.title}</h2>
                            </div>
                            <div className="flex flex-col gap-4 pr-3 h-[calc(100vh-220px)]">
                                <Card><CardHeader><CardTitle><div className="h-4 bg-muted rounded w-3/4 animate-pulse" /></CardTitle></CardHeader><CardContent><div className="space-y-2"><div className="h-4 bg-muted rounded w-full" /><div className="h-4 bg-muted rounded w-5/6" /></div></CardContent><CardFooter><div className="h-8 bg-muted rounded w-full" /></CardFooter></Card>
                            </div>
                        </div>
                    ))}
                </div>
            }
        />
    </>
  );
}

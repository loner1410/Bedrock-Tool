import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { PageHeader } from '@/components/page-header';

type Deal = {
  id: string;
  title: string;
  company: string;
  value: number;
  contact: {
    name: string;
    avatarUrl: string;
    fallback: string;
  };
};

const salesPipeline: {
  id: string;
  title: string;
  deals: Deal[];
}[] = [
  {
    id: 'new-lead',
    title: 'New Lead',
    deals: [
      { id: 'd1', title: 'Website Redesign', company: 'Innovate Inc.', value: 25000, contact: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' } },
      { id: 'd2', title: 'Mobile App Development', company: 'Tech Solutions', value: 45000, contact: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW' } },
    ],
  },
  {
    id: 'contacted',
    title: 'Contacted',
    deals: [
      { id: 'd3', title: 'Cloud Migration', company: 'Data Systems', value: 35000, contact: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'CB' } },
    ],
  },
  {
    id: 'proposal-sent',
    title: 'Proposal Sent',
    deals: [
      { id: 'd4', title: 'SEO & Marketing Campaign', company: 'Growth Co.', value: 15000, contact: { name: 'Diana Prince', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'DP' } },
      { id: 'd5', title: 'E-commerce Platform', company: 'Global Mart', value: 60000, contact: { name: 'Eve Adams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'EA' } },
    ],
  },
  {
    id: 'negotiation',
    title: 'Negotiation',
    deals: [
      { id: 'd6', title: 'Custom CRM Development', company: 'Connectify', value: 80000, contact: { name: 'Frank Miller', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'FM' } },
    ],
  },
  {
    id: 'won',
    title: 'Won',
    deals: [],
  },
];


function SalesDealCard({ deal }: { deal: Deal }) {
  return (
    <Card>
      <CardHeader className="p-4">
        <div className="flex items-start justify-between">
          <CardTitle className="text-base font-medium">{deal.title}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="w-6 h-6">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Archive</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="text-sm text-muted-foreground">{deal.company}</p>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-primary">
            ${deal.value.toLocaleString()}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{deal.contact.name}</span>
            <Avatar className="w-8 h-8">
              <AvatarImage src={deal.contact.avatarUrl} alt={deal.contact.name} data-ai-hint="person" />
              <AvatarFallback>{deal.contact.fallback}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


export default function SalesKanbanPage() {
  return (
    <>
      <PageHeader title="Sales Pipeline">
        <Button>
          <PlusCircle />
          <span>Add Deal</span>
        </Button>
      </PageHeader>
      <KanbanBoard>
        {salesPipeline.map((column) => (
          <KanbanColumn key={column.id} title={column.title} count={column.deals.length}>
            {column.deals.map((deal) => (
              <SalesDealCard key={deal.id} deal={deal} />
            ))}
          </KanbanColumn>
        ))}
      </KanbanBoard>
    </>
  );
}

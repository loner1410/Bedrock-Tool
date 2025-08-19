
'use client';

import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { PageHeader } from '@/components/page-header';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';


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

type SalesPipelineColumn = {
  id: string;
  title: string;
  deals: Deal[];
};

const initialSalesPipeline: SalesPipelineColumn[] = [
  {
    id: 'proposal-sent',
    title: 'Proposal Sent',
    deals: [
      { id: 'd1', title: 'Website Redesign', company: 'Innovate Inc.', value: 25000, contact: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' } },
      { id: 'd2', title: 'Mobile App Development', company: 'Tech Solutions', value: 45000, contact: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW' } },
    ],
  },
  {
    id: 'meet-scheduled',
    title: 'Meet Scheduled',
    deals: [
      { id: 'd3', title: 'Cloud Migration', company: 'Data Systems', value: 35000, contact: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'CB' } },
    ],
  },
  {
    id: 'proposal-development',
    title: 'Proposal Development',
    deals: [
      { id: 'd4', title: 'SEO & Marketing Campaign', company: 'Growth Co.', value: 15000, contact: { name: 'Diana Prince', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'DP' } },
    ],
  },
  {
    id: 'negotiation',
    title: 'Negotiation',
    deals: [
      { id: 'd5', title: 'E-commerce Platform', company: 'Global Mart', value: 60000, contact: { name: 'Eve Adams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'EA' } },
      { id: 'd6', title: 'Custom CRM Development', company: 'Connectify', value: 80000, contact: { name: 'Frank Miller', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'FM' } },
    ],
  },
  {
    id: 'closed-won',
    title: 'Closed Won',
    deals: [],
  },
  {
    id: 'closed-lost',
    title: 'Closed Lost',
    deals: [],
  },
];

const dealSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  company: z.string().min(2, { message: "Company must be at least 2 characters." }),
  value: z.coerce.number().positive({ message: "Value must be a positive number." }),
  contactName: z.string().min(2, { message: "Contact name must be at least 2 characters." }),
});

function SalesDealCard({ deal, ...props }: { deal: Deal, [key: string]: any }) {
  return (
    <Card {...props}>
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

function AddDealDialog({ onDealAdd }: { onDealAdd: (deal: Deal) => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof dealSchema>>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      title: "",
      company: "",
      value: 0,
      contactName: "",
    },
  });

  function onSubmit(values: z.infer<typeof dealSchema>) {
    const newDeal: Deal = {
      id: `d${Math.random().toString(36).substr(2, 9)}`,
      ...values,
      contact: {
        name: values.contactName,
        avatarUrl: 'https://placehold.co/40x40.png',
        fallback: values.contactName.substring(0, 2).toUpperCase(),
      },
    };
    onDealAdd(newDeal);
    setOpen(false);
    form.reset();
    toast({
      title: "Deal Added",
      description: `${values.title} has been added to the pipeline.`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle />
          <span>Add Deal</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Deal</DialogTitle>
          <DialogDescription>
            Enter the details of the new deal to add it to your sales pipeline.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deal Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Website Redesign" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="company"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Innovate Inc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Value ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 25000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="contactName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Alice Johnson" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Add Deal</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}


export default function SalesKanbanPage() {
  const [salesPipeline, setSalesPipeline] = useState<SalesPipelineColumn[]>(initialSalesPipeline);

  const handleDealAdd = (deal: Deal) => {
    setSalesPipeline((prevPipeline) => {
      const newPipeline = [...prevPipeline];
      const proposalSentColumn = newPipeline.find(col => col.id === 'proposal-sent');
      if (proposalSentColumn) {
        proposalSentColumn.deals.unshift(deal);
      }
      return newPipeline;
    });
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) {
      return;
    }

    const sourceColIndex = salesPipeline.findIndex(col => col.id === source.droppableId);
    const destColIndex = salesPipeline.findIndex(col => col.id === destination.droppableId);
    const sourceCol = salesPipeline[sourceColIndex];
    const destCol = salesPipeline[destColIndex];

    const sourceDeals = [...sourceCol.deals];
    const [removed] = sourceDeals.splice(source.index, 1);

    const newPipeline = [...salesPipeline];

    if (source.droppableId === destination.droppableId) {
      sourceDeals.splice(destination.index, 0, removed);
      const newCol = {
        ...sourceCol,
        deals: sourceDeals,
      };
      newPipeline[sourceColIndex] = newCol;
      setSalesPipeline(newPipeline);
    } else {
      const destDeals = [...destCol.deals];
      destDeals.splice(destination.index, 0, removed);
      const newSourceCol = {
        ...sourceCol,
        deals: sourceDeals,
      };
      const newDestCol = {
        ...destCol,
        deals: destDeals,
      };
      newPipeline[sourceColIndex] = newSourceCol;
      newPipeline[destColIndex] = newDestCol;
      setSalesPipeline(newPipeline);
    }
  };

  return (
    <>
      <PageHeader title="Sales Pipeline">
        <AddDealDialog onDealAdd={handleDealAdd} />
      </PageHeader>
      <DragDropContext onDragEnd={onDragEnd}>
        <KanbanBoard>
          {salesPipeline.map((column) => (
            <Droppable key={column.id} droppableId={column.id}>
              {(provided) => (
                <KanbanColumn
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  title={column.title}
                  count={column.deals.length}
                >
                  {column.deals.map((deal, index) => (
                    <Draggable key={deal.id} draggableId={deal.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <SalesDealCard deal={deal} />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </KanbanColumn>
              )}
            </Droppable>
          ))}
        </KanbanBoard>
      </DragDropContext>
    </>
  );
}

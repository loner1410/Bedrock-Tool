
'use client';

import { Calendar, MoreHorizontal, PlusCircle, StickyNote } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { useAppContext } from '@/context/app-context';
import { Deal, SalesPipelineColumn, Client } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';


const dealSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  companyName: z.string().min(2, { message: "Company must be at least 2 characters." }),
  value: z.coerce.number().positive({ message: "Value must be a positive number." }),
  pocName: z.string().min(2, { message: "Contact name must be at least 2 characters." }),
  industry: z.string().min(2, { message: "Industry must be at least 2 characters." }),
  city: z.string().min(2, { message: "City must be at least 2 characters." }),
  phoneNumber: z.string().min(10, { message: "Please enter a valid phone number." }),
  intent: z.string().optional(),
});

const editDealSchema = z.object({
  meetingDate: z.date().optional(),
  meetingNotes: z.string().optional(),
});

function EditDealDialog({ deal, onDealUpdate, children }: { deal: Deal, onDealUpdate: (deal: Deal) => void, children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const form = useForm<z.infer<typeof editDealSchema>>({
      resolver: zodResolver(editDealSchema),
      defaultValues: {
        meetingDate: deal.meetingDate,
        meetingNotes: deal.meetingNotes,
      },
    });
  
    function onSubmit(values: z.infer<typeof editDealSchema>) {
      const updatedDeal = { ...deal, ...values };
      onDealUpdate(updatedDeal);
      setOpen(false);
      toast({
        title: "Deal Updated",
        description: `Details for "${deal.title}" have been updated.`,
      });
    }
  
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Edit Deal: {deal.title}</DialogTitle>
            <DialogDescription>
              Add or update meeting details and notes.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="meetingDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Meeting Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="meetingNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discovery Meeting Notes</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter key takeaways from the meeting..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  }

function SalesDealCard({ deal, onDealUpdate, onDealDelete, ...props }: { deal: Deal, onDealUpdate: (deal: Deal) => void, onDealDelete: (dealId: string) => void, [key: string]: any }) {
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
              <EditDealDialog deal={deal} onDealUpdate={onDealUpdate}>
                 <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit</DropdownMenuItem>
              </EditDealDialog>
              <DropdownMenuItem>Archive</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onSelect={() => onDealDelete(deal.id)}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="text-sm text-muted-foreground">{deal.companyName}</p>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-primary">
            ${deal.value.toLocaleString()}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{deal.pocName}</span>
            <Avatar className="w-8 h-8">
              <AvatarImage src={deal.contact.avatarUrl} alt={deal.pocName} data-ai-hint="person" />
              <AvatarFallback>{deal.contact.fallback}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-start gap-4 p-4 pt-0 text-xs text-muted-foreground">
        {deal.meetingDate && (
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{format(deal.meetingDate, 'MMM d')}</span>
          </div>
        )}
        {deal.meetingNotes && (
           <div className="flex items-center gap-1">
            <StickyNote className="w-3 h-3" />
            <span>Notes Added</span>
          </div>
        )}
      </CardFooter>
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
      companyName: "",
      value: 0,
      pocName: "",
      industry: "",
      city: "",
      phoneNumber: "",
      intent: "",
    },
  });

  function onSubmit(values: z.infer<typeof dealSchema>) {
    const newDeal: Deal = {
      id: `d${Math.random().toString(36).substr(2, 9)}`,
      ...values,
      intent: values.intent || '',
      website: `${values.companyName.toLowerCase().replace(/\s/g, '')}.com`,
      companySize: '10-49',
      mainOfficeAddress: `${values.city}, USA`,
      contact: {
        name: values.pocName,
        avatarUrl: 'https://placehold.co/40x40.png',
        fallback: values.pocName.substring(0, 2).toUpperCase(),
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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
          <DialogDescription>
            Enter the details for the new lead.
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
              name="companyName"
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
              name="pocName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>POC Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Alice Johnson" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Technology" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., San Francisco" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 123-456-7890" {...field} />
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
              name="intent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Intent</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Describe the client's needs or goals..." {...field} />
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
  const { salesPipeline, setSalesPipeline, clients, addClient, addProject, deleteDeal } = useAppContext();
  const { toast } = useToast();

  const handleDealAdd = (deal: Deal) => {
    setSalesPipeline((prevPipeline) => {
      const newPipeline = [...prevPipeline];
      const proposalSentColumn = newPipeline.find(col => col.id === 'proposal-sent');
      if (proposalSentColumn) {
        proposalSentColumn.deals.unshift(deal);
      }
      return newPipeline;
    });

    // Automatically add a new client if one doesn't exist
    if (!clients.some(c => c.companyName === deal.companyName)) {
        const newClient: Client = {
            id: `CLI-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
            companyName: deal.companyName,
            industry: deal.industry,
            city: deal.city,
            website: deal.website,
            companySize: deal.companySize,
            mainOfficeAddress: deal.mainOfficeAddress,
        };
        addClient(newClient);
        toast({
            title: "New Client Created",
            description: `${deal.companyName} has been added to your CRM.`
        });
    }
  };

  const handleDealUpdate = (updatedDeal: Deal) => {
    setSalesPipeline(prevPipeline => 
      prevPipeline.map(column => ({
        ...column,
        deals: column.deals.map(deal => 
          deal.id === updatedDeal.id ? updatedDeal : deal
        ),
      }))
    );
  };

  const handleDealDelete = (dealId: string) => {
    deleteDeal(dealId);
    toast({
      title: 'Deal Deleted',
      description: 'The deal has been removed from the pipeline.',
    });
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceColIndex = salesPipeline.findIndex(col => col.id === source.droppableId);
    const destColIndex = salesPipeline.findIndex(col => col.id === destination.droppableId);
    const sourceCol = salesPipeline[sourceColIndex];
    const destCol = salesPipeline[destColIndex];

    const sourceDeals = [...sourceCol.deals];
    const [movedDeal] = sourceDeals.splice(source.index, 1);
    const newPipeline = [...salesPipeline];

    if (source.droppableId === destination.droppableId) {
      sourceDeals.splice(destination.index, 0, movedDeal);
      const newCol = { ...sourceCol, deals: sourceDeals };
      newPipeline[sourceColIndex] = newCol;
      setSalesPipeline(newPipeline);
    } else {
      const destDeals = [...destCol.deals];
      destDeals.splice(destination.index, 0, movedDeal);
      const newSourceCol = { ...sourceCol, deals: sourceDeals };
      const newDestCol = { ...destCol, deals: destDeals };
      newPipeline[sourceColIndex] = newSourceCol;
      newPipeline[destColIndex] = newDestCol;
      setSalesPipeline(newPipeline);
      
      if (destination.droppableId === 'closed-won') {
        if (!clients.some(c => c.companyName === movedDeal.companyName)) {
            const newClient = {
                id: `CLI-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                companyName: movedDeal.companyName,
                industry: movedDeal.industry,
                city: movedDeal.city,
                website: movedDeal.website,
                companySize: movedDeal.companySize,
                mainOfficeAddress: movedDeal.mainOfficeAddress,
            };
            addClient(newClient);
        }

        const newProject = {
            id: `p${Math.random().toString(36).substr(2, 9)}`,
            title: `New Project for ${movedDeal.companyName}`,
            dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
            assignees: [{ name: 'PM', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'PM' }],
            subtasks: [
                { id: `st1-${movedDeal.id}`, title: 'Define project scope', completed: false },
                { id: `st2-${movedDeal.id}`, title: 'Set key milestones', completed: false },
                { id: `st3-${movedDeal.id}`, title: 'Establish high-level timeline', completed: false },
            ],
            comments: 0,
            attachments: 0,
        };
        addProject(newProject);
        
        toast({
            title: "Deal Won!",
            description: `Client "${movedDeal.companyName}" and a new project have been created.`,
        });
      }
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
                          <SalesDealCard deal={deal} onDealUpdate={handleDealUpdate} onDealDelete={handleDealDelete} />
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


'use client';

import { useState, useEffect, useRef } from 'react';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAppContext } from '@/context/app-context';
import { useToast } from '@/hooks/use-toast';
import { Deal } from '@/lib/types';
import { DropResult } from 'react-beautiful-dnd';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Calendar, MoreHorizontal, StickyNote, Calendar as CalendarIcon, ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AddDealDialog } from './add-deal-dialog';
import { SafeDraggable } from '../dnd/SafeDraggable';
import { SafeDroppable } from '../dnd/SafeDroppable';

const editDealSchema = z.object({
  meetingDate: z.date().optional(),
  meetingNotes: z.string().optional(),
});

function EditDealDialog({ deal, columnId, onDealUpdate, children }: { deal: Deal, columnId: string, onDealUpdate: (dealId: string, columnId: string, updatedData: Partial<Deal>) => void, children: React.ReactNode }) {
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
      onDealUpdate(deal.id, columnId, values);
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

function SalesDealCard({ deal, columnId, onDealUpdate, onDealDelete, onMove, isFirstColumn, isLastColumn, ...props }: { deal: Deal, columnId: string, onDealUpdate: (dealId: string, columnId: string, updatedData: Partial<Deal>) => void, onDealDelete: (dealId: string, columnId: string) => void, onMove: (dealId: string, columnId: string, direction: 'left' | 'right') => void, isFirstColumn: boolean, isLastColumn: boolean, [key: string]: any }) {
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
              <EditDealDialog deal={deal} columnId={columnId} onDealUpdate={onDealUpdate}>
                 <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit</DropdownMenuItem>
              </EditDealDialog>
              <DropdownMenuItem>Archive</DropdownMenuItem>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem
                    className="text-destructive"
                    onSelect={(e) => e.preventDefault()}
                  >
                    Delete
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the deal "{deal.title}".
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDealDelete(deal.id, columnId)}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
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
      <CardFooter className="flex items-center justify-between p-4 pt-0">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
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
        </div>
        <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={() => onMove(deal.id, columnId, 'left')} disabled={isFirstColumn}>
                <ArrowLeft className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onMove(deal.id, columnId, 'right')} disabled={isLastColumn}>
                <ArrowRight className="w-4 h-4" />
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default function SalesKanbanWrapper() {
    const { salesPipeline, addDeal, updateDeal, deleteDeal, reorderSalesPipeline, handleDealWon } = useAppContext();
    const [isClient, setIsClient] = useState(false);
    const lastSigRef = useRef<string>("");

    useEffect(() => {
        setIsClient(true);
    }, []);

    const sigOf = (r: DropResult) =>
      `${r.draggableId}|${r.source.droppableId}:${r.source.index}->${r.destination?.droppableId}:${r.destination?.index}`;

    const findColumnIdByDeal = (dealId: string) => {
      for (const c of salesPipeline) {
        if (c.deals?.some(d => String(d.id) === String(dealId))) return c.id;
      }
      return null;
    };

    const onDragEnd = (result: DropResult) => {
        const { source, destination, draggableId } = result;
        if (!destination) return;

        // de-dupe in React dev/StrictMode
        const sig = sigOf(result);
        if (sig === lastSigRef.current) return;
        lastSigRef.current = sig;

        // resolve true source from current state (don’t trust source.droppableId blindly)
        const trueSourceId = findColumnIdByDeal(draggableId) ?? source.droppableId;

        // closed-won is exclusive
        if (destination.droppableId === "closed-won" && trueSourceId !== "closed-won") {
          const srcCol = salesPipeline.find(c => c.id === trueSourceId);
          const deal = srcCol?.deals.find(d => String(d.id) === String(draggableId));
          if (!deal) return; // nothing to do
          handleDealWon(deal, trueSourceId);
          return;
        }

        if (trueSourceId === destination.droppableId && source.index === destination.index) return;

        // clamp dest index to current list length
        const destLen = salesPipeline.find(c => c.id === destination.droppableId)?.deals.length ?? 0;
        const safeDestIndex = Math.max(0, Math.min(destination.index, destLen));

        reorderSalesPipeline(
          { droppableId: trueSourceId, index: source.index },
          { droppableId: destination.droppableId, index: safeDestIndex },
          draggableId
        );
    };

    const handleMove = (dealId: string, columnId: string, direction: 'left' | 'right') => {
        const movablePipeline = salesPipeline.filter(c => c.id !== 'closed-lost');
        const sourceColIndex = movablePipeline.findIndex(c => c.id === columnId);
        const sourceDealIndex = movablePipeline[sourceColIndex].deals.findIndex(d => d.id === dealId);
        
        if (sourceColIndex === -1 || sourceDealIndex === -1) return;
    
        const destColIndex = direction === 'left' ? sourceColIndex - 1 : sourceColIndex + 1;
        if (destColIndex < 0 || destColIndex >= movablePipeline.length) return;
        
        const destinationColumn = movablePipeline[destColIndex];

        if (destinationColumn.id === 'closed-won') {
            const dealToMove = movablePipeline[sourceColIndex].deals[sourceDealIndex];
            handleDealWon(dealToMove, columnId);
        } else {
            const source = { droppableId: columnId, index: sourceDealIndex };
            const destination = { droppableId: destinationColumn.id, index: 0 };
            reorderSalesPipeline(source, destination, dealId);
        }
    };

    if (!isClient) {
        return (
            <>
                <div className="flex justify-end mb-4">
                    <AddDealDialog onDealAdd={addDeal} />
                </div>
                <div className="flex gap-4 pb-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="flex flex-col w-80 shrink-0">
                            <div className="flex items-center justify-between p-2 mb-2">
                                <div className="h-6 bg-muted rounded w-24 animate-pulse" />
                            </div>
                            <div className="flex-1">
                                <div className="flex flex-col gap-4 pr-3 h-[calc(100vh-220px)]">
                                    <Card>
                                        <CardHeader className="p-4 pb-2">
                                            <CardTitle><div className="h-4 bg-muted rounded w-3/4 animate-pulse" /></CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-4 pt-2 space-y-2">
                                            <div className="h-4 bg-muted rounded w-full" />
                                            <div className="h-4 bg-muted rounded w-5/6" />
                                        </CardContent>
                                        <CardFooter className="p-4 pt-0">
                                            <div className="h-8 bg-muted rounded w-full animate-pulse" />
                                        </CardFooter>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </>
        );
    }

    return (
        <>
            <div className="flex justify-end mb-4">
                <AddDealDialog onDealAdd={addDeal} />
            </div>
            
            <KanbanBoard onDragEnd={onDragEnd}>
                {salesPipeline.map((column, colIndex) => (
                    <SafeDroppable
                      key={String(column.id)}
                      droppableId={String(column.id)}
                      isDropDisabled={column.id === 'closed-lost'}
                      isCombineEnabled={false}
                    >
                        {(provided) => (
                            <KanbanColumn
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                title={column.title}
                                count={column.deals.length}
                            >
                                {column.deals.map((deal, index) => (
                                    <SafeDraggable
                                      key={deal.id}
                                      draggableId={String(deal.id)}
                                      index={index}
                                      isDragDisabled={false}
                                      disableInteractiveElementBlocking={false}
                                      shouldRespectForcePress={false}
                                    >
                                        {(provided) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                            >
                                                <SalesDealCard 
                                                    deal={deal} 
                                                    columnId={column.id} 
                                                    onDealUpdate={updateDeal} 
                                                    onDealDelete={deleteDeal}
                                                    onMove={handleMove}
                                                    isFirstColumn={colIndex === 0}
                                                    isLastColumn={column.id === 'closed-won'}
                                                />
                                            </div>
                                        )}
                                    </SafeDraggable>
                                ))}
                                {provided.placeholder}
                            </KanbanColumn>
                        )}
                    </SafeDroppable>
                ))}
            </KanbanBoard>
            
        </>
    );
}

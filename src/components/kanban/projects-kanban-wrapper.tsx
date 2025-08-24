
'use client';

import { useState, useEffect, useRef } from 'react';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppContext } from '@/context/app-context';
import { useToast } from '@/hooks/use-toast';
import { ProjectTask } from '@/lib/types';
import { DropResult } from 'react-beautiful-dnd';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { MoreHorizontal, Calendar, MessageCircle, Paperclip, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { AddTaskDialog } from './add-project-task-dialog';
import { SafeDroppable } from '../dnd/SafeDroppable';
import { SafeDraggable } from '../dnd/SafeDraggable';

const taskSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  subtasks: z.array(z.object({
    id: z.string(),
    title: z.string().min(1, { message: 'Subtask title cannot be empty.' }),
    completed: z.boolean(),
  })),
});

function EditTaskDialog({ task, columnId, onTaskUpdate, children }: { task: ProjectTask, columnId: string, onTaskUpdate: (taskId: string, columnId: string, updatedData: Partial<ProjectTask>) => void, children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const form = useForm<z.infer<typeof taskSchema>>({
      resolver: zodResolver(taskSchema),
      defaultValues: {
        title: task.title,
        subtasks: task.subtasks || [],
      },
    });
  
    const { fields, append, remove } = useFieldArray({
      control: form.control,
      name: "subtasks",
    });
  
    function onSubmit(values: z.infer<typeof taskSchema>) {
      onTaskUpdate(task.id, columnId, values);
      setOpen(false);
      toast({
        title: "Task Updated",
        description: `The task "${values.title}" has been updated.`,
      });
    }
    
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Update the details for this task.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Title</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Design new dashboard layout" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
  
              <div>
                <FormLabel>Subtasks</FormLabel>
                <div className="space-y-2 mt-2">
                  {fields.map((field, index) => (
                     <FormField
                     key={field.id}
                     control={form.control}
                     name={`subtasks.${index}.title`}
                     render={({ field: subtaskField }) => (
                       <FormItem className="flex items-center gap-2">
                         <FormControl>
                           <Input {...subtaskField} />
                         </FormControl>
                         <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                           <Trash2 className="w-4 h-4 text-destructive" />
                         </Button>
                       </FormItem>
                     )}
                   />
                  ))}
                </div>
                 <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => append({ id: crypto.randomUUID(), title: '', completed: false })}
                >
                  Add Subtask
                </Button>
              </div>
              
              <DialogFooter>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  }

function ProjectTaskCard({ task, columnId, onSubtaskToggle, onTaskUpdate, onTaskDelete, onMove, isFirstColumn, isLastColumn, ...props }: { task: ProjectTask, columnId: string, onSubtaskToggle: (taskId: string, subtaskId: string, columnId: string) => void, onTaskUpdate: (taskId: string, columnId: string, updatedData: Partial<ProjectTask>) => void, onTaskDelete: (taskId: string, columnId: string) => void, onMove: (taskId: string, columnId: string, direction: 'left' | 'right') => void, isFirstColumn: boolean, isLastColumn: boolean, [key: string]: any }) {
    const completedSubtasks = task.subtasks.filter((st) => st.completed).length;
    const progress = task.subtasks.length > 0 ? (completedSubtasks / task.subtasks.length) * 100 : 0;
  
    return (
      <Card {...props}>
        <CardHeader className="p-4 pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-base font-medium">{task.title}</CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="w-6 h-6">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <EditTaskDialog task={task} columnId={columnId} onTaskUpdate={onTaskUpdate}>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit</DropdownMenuItem>
                </EditTaskDialog>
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
                        This action cannot be undone. This will permanently delete the task "{task.title}".
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onTaskDelete(task.id, columnId)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-2 space-y-4">
          {task.subtasks.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2 text-sm text-muted-foreground">
                <span>Progress</span>
                <span>{completedSubtasks}/{task.subtasks.length}</span>
              </div>
              <Progress value={progress} />
            </div>
          )}
          {task.subtasks.length > 0 && (
            <ScrollArea className="h-24">
              <div className="space-y-2 pr-4">
                {task.subtasks.map((subtask) => (
                  <div key={subtask.id} className="flex items-center gap-2">
                    <Checkbox id={`${task.id}-${subtask.id}`} checked={subtask.completed} onCheckedChange={() => onSubtaskToggle(task.id, subtask.id, columnId)} />
                    <label htmlFor={`${task.id}-${subtask.id}`} className={`text-sm ${subtask.completed ? 'line-through text-muted-foreground' : ''}`}>{subtask.title}</label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
        <CardFooter className="flex items-center justify-between p-4 pt-0">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{task.dueDate ? format(task.dueDate, 'MMM d') : ''}</span>
              </div>
              <div className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>{task.comments}</span>
              </div>
              <div className="flex items-center gap-1">
                  <Paperclip className="w-4 h-4" />
                  <span>{task.attachments}</span>
              </div>
          </div>
          <div className="flex items-center">
            <Button variant="ghost" size="icon" onClick={() => onMove(task.id, columnId, 'left')} disabled={isFirstColumn}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="flex -space-x-2">
                {task.assignees.map(assignee => (
                    <Avatar key={assignee.name} className="w-8 h-8 border-2 border-card">
                        <AvatarImage src={assignee.avatarUrl} alt={assignee.name} data-ai-hint="person" />
                        <AvatarFallback>{assignee.fallback}</AvatarFallback>
                    </Avatar>
                ))}
            </div>
            <Button variant="ghost" size="icon" onClick={() => onMove(task.id, columnId, 'right')} disabled={isLastColumn}>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    );
  }

export default function ProjectsKanbanWrapper() {
    const { projectPipeline, addProject, updateProjectTask, deleteProjectTask, reorderProjectPipeline } = useAppContext();
    const [isClient, setIsClient] = useState(false);
    const lastSigRef = useRef<string>("");

    useEffect(() => {
        setIsClient(true);
    }, []);

    const sigOf = (r: DropResult) => `${r.draggableId}|${r.source.droppableId}:${r.source.index}->${r.destination?.droppableId}:${r.destination?.index}`;

    const findColumnIdByTask = (taskId: string) => {
        for (const c of projectPipeline) {
            if (c.tasks?.some(t => String(t.id) === String(taskId))) return c.id;
        }
        return null;
    };

    const onDragEnd = (result: DropResult) => {
        const { source, destination, draggableId } = result;
    
        if (!destination) return;

        const sig = sigOf(result);
        if (sig === lastSigRef.current) return;
        lastSigRef.current = sig;

        const trueSourceId = findColumnIdByTask(draggableId) ?? source.droppableId;
    
        if (trueSourceId === destination.droppableId && source.index === destination.index) {
          return;
        }
    
        reorderProjectPipeline(
            { droppableId: trueSourceId, index: source.index }, 
            destination, 
            draggableId
        );
    };

    const handleMove = (taskId: string, columnId: string, direction: 'left' | 'right') => {
        const sourceColIndex = projectPipeline.findIndex(c => c.id === columnId);
        const sourceTaskIndex = projectPipeline[sourceColIndex].tasks.findIndex(t => t.id === taskId);
    
        if (sourceColIndex === -1 || sourceTaskIndex === -1) return;
    
        const destColIndex = direction === 'left' ? sourceColIndex - 1 : sourceColIndex + 1;
        if (destColIndex < 0 || destColIndex >= projectPipeline.length) return;
    
        const source = { droppableId: columnId, index: sourceTaskIndex };
        const destination = { droppableId: projectPipeline[destColIndex].id, index: 0 };
    
        reorderProjectPipeline(source, destination, taskId);
    };

    const handleSubtaskToggle = (taskId: string, subtaskId: string, columnId: string) => {
        const column = projectPipeline.find(c => c.id === columnId);
        const task = column?.tasks.find(t => t.id === taskId);
        if (task) {
          const newSubtasks = task.subtasks.map(subtask => 
            subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask
          );
          updateProjectTask(taskId, columnId, { subtasks: newSubtasks });
        }
    };
    
    if (!isClient) {
        return (
            <>
                <div className="flex justify-end mb-4">
                    <AddTaskDialog onTaskAdd={addProject} />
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
              <AddTaskDialog onTaskAdd={addProject} />
            </div>
            
              <KanbanBoard onDragEnd={onDragEnd}>
                  {projectPipeline.map((column, colIndex) => (
                      <SafeDroppable
                        key={String(column.id)}
                        droppableId={String(column.id)}
                        isDropDisabled={false}
                        isCombineEnabled={false}
                        ignoreContainerClipping={false}
                      >
                          {(provided) => (
                              <KanbanColumn
                                  listRef={provided.innerRef}
                                  listProps={provided.droppableProps}
                                  title={column.title}
                                  count={column.tasks.length}
                              >
                                  {column.tasks.map((task, index) => (
                                      <SafeDraggable
                                        key={task.id}
                                        draggableId={String(task.id)}
                                        index={index}
                                        isDragDisabled={false}
                                        disableInteractiveElementBlocking={false}
                                        shouldRespectForcePress={false}
                                      >
                                          {(prov) => (
                                              <div
                                                  ref={prov.innerRef}
                                                  {...prov.draggableProps}
                                                  {...prov.dragHandleProps}
                                              >
                                                  <ProjectTaskCard 
                                                    task={task} 
                                                    columnId={column.id} 
                                                    onSubtaskToggle={handleSubtaskToggle} 
                                                    onTaskUpdate={updateProjectTask} 
                                                    onTaskDelete={deleteProjectTask}
                                                    onMove={handleMove}
                                                    isFirstColumn={colIndex === 0}
                                                    isLastColumn={colIndex === projectPipeline.length - 1}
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

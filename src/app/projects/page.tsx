
'use client';

import { MoreHorizontal, PlusCircle, Calendar, MessageCircle, Paperclip, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { PageHeader } from '@/components/page-header';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppContext } from '@/context/app-context';
import { ProjectTask, ProjectPipelineColumn, Subtask } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';


const taskSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  subtasks: z.array(z.object({
    id: z.string(),
    title: z.string().min(1, { message: 'Subtask title cannot be empty.' }),
    completed: z.boolean(),
  })),
});

function EditTaskDialog({ task, onTaskUpdate, children }: { task: ProjectTask, onTaskUpdate: (task: ProjectTask) => void, children: React.ReactNode }) {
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
    const updatedTask = { ...task, ...values };
    onTaskUpdate(updatedTask);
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
                onClick={() => append({ id: `st${Math.random().toString(36).substr(2, 9)}`, title: '', completed: false })}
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


function ProjectTaskCard({ task, columnId, onSubtaskToggle, onTaskUpdate, onTaskDelete, ...props }: { task: ProjectTask, columnId: string, onSubtaskToggle: (taskId: string, subtaskId: string) => void, onTaskUpdate: (task: ProjectTask) => void, onTaskDelete: (taskId: string, columnId: string) => void, [key: string]: any }) {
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
              <EditTaskDialog task={task} onTaskUpdate={onTaskUpdate}>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit</DropdownMenuItem>
              </EditTaskDialog>
              <DropdownMenuItem className="text-destructive" onSelect={() => onTaskDelete(task.id, columnId)}>Delete</DropdownMenuItem>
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
                  <Checkbox id={`${task.id}-${subtask.id}`} checked={subtask.completed} onCheckedChange={() => onSubtaskToggle(task.id, subtask.id)} />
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
                <span>{format(task.dueDate, 'MMM d')}</span>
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
        <div className="flex -space-x-2">
            {task.assignees.map(assignee => (
                <Avatar key={assignee.name} className="w-8 h-8 border-2 border-card">
                    <AvatarImage src={assignee.avatarUrl} alt={assignee.name} data-ai-hint="person" />
                    <AvatarFallback>{assignee.fallback}</AvatarFallback>
                </Avatar>
            ))}
        </div>
      </CardFooter>
    </Card>
  );
}

function AddTaskDialog({ onTaskAdd }: { onTaskAdd: (task: ProjectTask) => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      subtasks: [],
    },
  });

  function onSubmit(values: z.infer<typeof taskSchema>) {
    const newTask: ProjectTask = {
      id: `p${Math.random().toString(36).substr(2, 9)}`,
      title: values.title,
      dueDate: new Date(),
      assignees: [],
      subtasks: values.subtasks,
      comments: 0,
      attachments: 0,
    };
    onTaskAdd(newTask);
    setOpen(false);
    form.reset();
    toast({
      title: "Task Added",
      description: `${values.title} has been added to the backlog.`,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle />
          <span>New Task</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
          <DialogDescription>
            Enter the details for the new task.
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
            <DialogFooter>
              <Button type="submit">Add Task</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}


export default function ProjectsKanbanPage() {
  const { projectPipeline, setProjectPipeline, addProject, deleteProjectTask } = useAppContext();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleTaskAdd = (task: ProjectTask) => {
    addProject(task);
  };
  
  const handleTaskUpdate = (updatedTask: ProjectTask) => {
    setProjectPipeline(prevPipeline => 
      prevPipeline.map(column => ({
        ...column,
        tasks: column.tasks.map(task => 
          task.id === updatedTask.id ? updatedTask : task
        ),
      }))
    );
  };

  const handleTaskDelete = (taskId: string, columnId: string) => {
    deleteProjectTask(taskId, columnId);
    toast({
        title: "Task Deleted",
        description: "The project task has been removed.",
    });
  };

  const handleSubtaskToggle = (taskId: string, subtaskId: string) => {
    setProjectPipeline(prevPipeline => {
      const newPipeline = prevPipeline.map(column => ({
        ...column,
        tasks: column.tasks.map(task => {
          if (task.id === taskId) {
            return {
              ...task,
              subtasks: task.subtasks.map(subtask => {
                if (subtask.id === subtaskId) {
                  return { ...subtask, completed: !subtask.completed };
                }
                return subtask;
              }),
            };
          }
          return task;
        }),
      }));
      return newPipeline;
    });
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) {
      return;
    }

    const sourceColIndex = projectPipeline.findIndex(col => col.id === source.droppableId);
    const destColIndex = projectPipeline.findIndex(col => col.id === destination.droppableId);
    const sourceCol = projectPipeline[sourceColIndex];
    const destCol = projectPipeline[destColIndex];

    const sourceTasks = [...sourceCol.tasks];
    const [removed] = sourceTasks.splice(source.index, 1);
    
    const newPipeline = [...projectPipeline];

    if (source.droppableId === destination.droppableId) {
      sourceTasks.splice(destination.index, 0, removed);
      const newCol = {
        ...sourceCol,
        tasks: sourceTasks,
      };
      newPipeline[sourceColIndex] = newCol;
      setProjectPipeline(newPipeline);
    } else {
      const destTasks = [...destCol.tasks];
      destTasks.splice(destination.index, 0, removed);
      const newSourceCol = {
        ...sourceCol,
        tasks: sourceTasks,
      };
      const newDestCol = {
        ...destCol,
        tasks: destTasks,
      };
      newPipeline[sourceColIndex] = newSourceCol;
      newPipeline[destColIndex] = newDestCol;
      setProjectPipeline(newPipeline);
    }
  };


  return (
    <>
      <PageHeader title="Projects">
        <AddTaskDialog onTaskAdd={handleTaskAdd} />
      </PageHeader>
      {isClient ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <KanbanBoard>
            {projectPipeline.map((column) => (
              <Droppable key={column.id} droppableId={column.id} isDropDisabled={false} isCombineEnabled={false} ignoreContainerClipping={false}>
                {(provided) => (
                  <KanbanColumn
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    title={column.title}
                    count={column.tasks.length}
                  >
                    {column.tasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            <ProjectTaskCard task={task} columnId={column.id} onSubtaskToggle={handleSubtaskToggle} onTaskUpdate={handleTaskUpdate} onTaskDelete={handleTaskDelete} />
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
      ) : (
        <KanbanBoard>
          {projectPipeline.map((column) => (
            <KanbanColumn key={column.id} title={column.title} count={0} />
          ))}
        </KanbanBoard>
      )}
    </>
  );
}

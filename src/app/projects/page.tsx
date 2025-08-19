
'use client';

import { MoreHorizontal, PlusCircle, Calendar, MessageCircle, Paperclip } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { KanbanBoard } from '@/components/kanban/kanban-board';
import { KanbanColumn } from '@/components/kanban/kanban-column';
import { PageHeader } from '@/components/page-header';
import { format } from 'date-fns';
import { useState } from 'react';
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
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';


type Subtask = { id: string; title: string; completed: boolean };
type ProjectTask = {
  id: string;
  title: string;
  dueDate: Date;
  assignees: { avatarUrl: string; fallback: string; name: string }[];
  subtasks: Subtask[];
  comments: number;
  attachments: number;
};

type ProjectPipelineColumn = {
  id: string;
  title: string;
  tasks: ProjectTask[];
};

const initialProjectPipeline: ProjectPipelineColumn[] = [
  {
    id: 'scoping',
    title: 'Scoping',
    tasks: [
      { id: 'p1', title: 'Define project scope for Innovate Inc.', dueDate: new Date('2024-08-15'), assignees: [{ avatarUrl: 'https://placehold.co/40x40.png', fallback: 'DP', name: 'Diana' }], subtasks: [], comments: 0, attachments: 0 },
    ],
  },
  {
    id: 'planning',
    title: 'Planning',
    tasks: [
      { id: 'p2', title: 'Break down milestones for Tech Solutions', dueDate: new Date('2024-08-20'), assignees: [], subtasks: [{id: 's1', title: 'API endpoints', completed: false}, {id: 's2', title: 'UI components', completed: false}], comments: 2, attachments: 1 },
    ],
  },
  {
    id: 'executing',
    title: 'Executing',
    tasks: [
      { id: 'p3', title: 'Build API for Data Systems integration', dueDate: new Date('2024-08-10'), assignees: [{ avatarUrl: 'https://placehold.co/40x40.png', fallback: 'CB', name: 'Charlie' }, { avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ', name: 'Alice' }], subtasks: [{id: 's3', title: 'Schema design', completed: true}, {id: 's4', title: 'Endpoint implementation', completed: true}, {id: 's5', title: 'Testing', completed: false}], comments: 5, attachments: 3 },
    ],
  },
  {
    id: 'pending-qc',
    title: 'Pending QC',
    tasks: [],
  },
  {
    id: 'closing',
    title: 'Closing',
    tasks: [
        { id: 'p4', title: 'Prepare "before and after" report for Growth Co.', dueDate: new Date('2024-08-05'), assignees: [{ avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW', name: 'Bob' }], subtasks: [{id: 's6', title: 'Copywriting', completed: true}, {id: 's7', title: 'Design mockups', completed: true}], comments: 1, attachments: 2 },
    ],
  },
  {
    id: 'completed',
    title: 'Completed',
    tasks: [],
  },
];

const taskSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
});

function EditTaskDialog({ task, onTaskUpdate, children }: { task: ProjectTask, onTaskUpdate: (task: ProjectTask) => void, children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task.title,
    },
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
      <DialogContent className="sm:max-w-[425px]">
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
            <DialogFooter>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


function ProjectTaskCard({ task, onSubtaskToggle, onTaskUpdate, ...props }: { task: ProjectTask, onSubtaskToggle: (taskId: string, subtaskId: string) => void, onTaskUpdate: (task: ProjectTask) => void, [key: string]: any }) {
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
              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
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
        {task.subtasks.slice(0, 2).map((subtask) => (
          <div key={subtask.id} className="flex items-center gap-2">
            <Checkbox id={subtask.id} checked={subtask.completed} onCheckedChange={() => onSubtaskToggle(task.id, subtask.id)} />
            <label htmlFor={subtask.id} className={`text-sm ${subtask.completed ? 'line-through text-muted-foreground' : ''}`}>{subtask.title}</label>
          </div>
        ))}
        {task.subtasks.length > 2 && <p className="text-xs text-muted-foreground">+{task.subtasks.length - 2} more subtasks</p>}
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
    },
  });

  function onSubmit(values: z.infer<typeof taskSchema>) {
    const newTask: ProjectTask = {
      id: `p${Math.random().toString(36).substr(2, 9)}`,
      title: values.title,
      dueDate: new Date(),
      assignees: [],
      subtasks: [],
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
  const [projectPipeline, setProjectPipeline] = useState<ProjectPipelineColumn[]>(initialProjectPipeline);

  const handleTaskAdd = (task: ProjectTask) => {
    setProjectPipeline((prevPipeline) => {
      const newPipeline = [...prevPipeline];
      const backlogColumn = newPipeline.find(col => col.id === 'scoping');
      if (backlogColumn) {
        backlogColumn.tasks.unshift(task);
      }
      return newPipeline;
    });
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
      <DragDropContext onDragEnd={onDragEnd}>
        <KanbanBoard>
          {projectPipeline.map((column) => (
             <Droppable key={column.id} droppableId={column.id}>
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
                          <ProjectTaskCard task={task} onSubtaskToggle={handleSubtaskToggle} onTaskUpdate={handleTaskUpdate} />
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

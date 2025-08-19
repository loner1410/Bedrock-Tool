
'use client';

import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';
import { format } from 'date-fns';
import { useState } from 'react';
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

type Priority = 'High' | 'Medium' | 'Low';
type Status = 'To Do' | 'In Progress' | 'Done';

type Task = {
  id: string;
  title: string;
  assignee: {
    name: string;
    avatarUrl: string;
    fallback: string;
  };
  dueDate: Date;
  priority: Priority;
  status: Status;
};

const initialTasks: Task[] = [
  {
    id: 'TASK-001',
    title: 'Update Q3 financial report',
    assignee: {
      name: 'Alice Johnson',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'AJ',
    },
    dueDate: new Date('2024-08-15'),
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 'TASK-002',
    title: 'Plan company offsite event',
    assignee: {
      name: 'Bob Williams',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'BW',
    },
    dueDate: new Date('2024-09-01'),
    priority: 'Medium',
    status: 'To Do',
  },
  {
    id: 'TASK-003',
    title: 'Onboard new marketing intern',
    assignee: {
      name: 'Charlie Brown',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'CB',
    },
    dueDate: new Date('2024-08-10'),
    priority: 'High',
    status: 'Done',
  },
  {
    id: 'TASK-004',
    title: 'Review and approve new website copy',
    assignee: {
      name: 'Diana Prince',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'DP',
    },
    dueDate: new Date('2024-08-12'),
    priority: 'Medium',
    status: 'In Progress',
  },
  {
    id: 'TASK-005',
    title: 'Fix login bug on mobile app',
    assignee: {
      name: 'Eve Adams',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'EA',
    },
    dueDate: new Date('2024-08-08'),
    priority: 'Low',
    status: 'To Do',
  },
];

const priorityClasses: Record<Priority, string> = {
  High: 'border-red-500/50 bg-red-500/20 text-red-700 dark:text-red-300 dark:bg-red-500/10 dark:border-red-500/30',
  Medium: 'border-yellow-500/50 bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 dark:bg-yellow-500/10 dark:border-yellow-500/30',
  Low: 'border-gray-500/50 bg-gray-500/20 text-gray-700 dark:text-gray-300 dark:bg-gray-500/10 dark:border-gray-500/30',
};
const statusClasses: Record<Status, string> = {
  'To Do': 'bg-gray-500/20 text-gray-700 dark:text-gray-300 dark:bg-gray-500/10',
  'In Progress': 'bg-blue-500/20 text-blue-700 dark:text-blue-300 dark:bg-blue-500/10',
  Done: 'bg-green-500/20 text-green-700 dark:text-green-300 dark:bg-green-500/10',
};

const taskSchema = z.object({
  title: z.string().min(3, { message: 'Title must be at least 3 characters.' }),
});

function EditTaskDialog({ task, onTaskUpdate, children }: { task: Task; onTaskUpdate: (task: Task) => void; children: React.ReactNode }) {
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
      title: 'Task Updated',
      description: `The task "${values.title}" has been updated.`,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>Update the details for this task.</DialogDescription>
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
                    <Textarea placeholder="e.g., Update Q3 financial report" {...field} />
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

export default function InternalTasksPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const handleTaskUpdate = (updatedTask: Task) => {
    setTasks((prevTasks) => prevTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  };

  return (
    <>
      <PageHeader title="Internal Tasks">
        <Button>
          <PlusCircle />
          <span>New Task</span>
        </Button>
      </PageHeader>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">{task.title}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={task.assignee.avatarUrl} alt={task.assignee.name} data-ai-hint="person" />
                        <AvatarFallback>{task.assignee.fallback}</AvatarFallback>
                      </Avatar>
                      <span>{task.assignee.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{format(task.dueDate, 'MMM d, yyyy')}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={priorityClasses[task.priority]}>
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={statusClasses[task.status]}>
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="w-8 h-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <EditTaskDialog task={task} onTaskUpdate={handleTaskUpdate}>
                           <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Edit Task</DropdownMenuItem>
                        </EditTaskDialog>
                        <DropdownMenuItem>Change Status</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}


'use client';

import { MoreHorizontal, PlusCircle, Calendar as CalendarIcon } from 'lucide-react';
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
import { useAppContext } from '@/context/app-context';
import { Task, Priority, Status } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';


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

function AddTaskDialog({ onTaskAdd }: { onTaskAdd: (task: Omit<Task, 'id'>) => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
    },
  });

  function onSubmit(values: z.infer<typeof taskSchema>) {
    const newTaskData: Omit<Task, 'id'> = {
      title: values.title,
      assignee: { name: 'You', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'U' },
      dueDate: new Date(),
      priority: 'Medium',
      status: 'To Do',
    };
    onTaskAdd(newTaskData);
    setOpen(false);
    form.reset();
    toast({
      title: "Task Added",
      description: `"${values.title}" has been added.`,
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
            Enter the details for the new internal task.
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
                    <Input placeholder="e.g., Finalize weekly report" {...field} />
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

export default function InternalTasksPage() {
  const { tasks, addTask, deleteTask, updateTask } = useAppContext();
  const { toast } = useToast();

  const handleTaskAdd = (taskData: Omit<Task, 'id'>) => {
    addTask(taskData);
  };

  const handleTaskDelete = (taskId: string, taskTitle: string) => {
    deleteTask(taskId);
    toast({
      title: 'Task Deleted',
      description: `The task "${taskTitle}" has been removed.`,
    });
  };

  const handleTaskUpdate = (taskId: string, updatedData: Partial<Task>) => {
    updateTask(taskId, updatedData);
    toast({
      title: "Task Updated",
      description: "Your changes have been saved.",
    });
  }

  return (
    <>
      <PageHeader title="Internal Tasks">
        <AddTaskDialog onTaskAdd={handleTaskAdd} />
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
                  <TableCell>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-[180px] justify-start text-left font-normal",
                            !task.dueDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {task.dueDate ? format(task.dueDate, "MMM d, yyyy") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={task.dueDate}
                          onSelect={(date) => date && handleTaskUpdate(task.id, { dueDate: date })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={task.priority}
                      onValueChange={(value: Priority) => handleTaskUpdate(task.id, { priority: value })}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                        value={task.status}
                        onValueChange={(value: Status) => handleTaskUpdate(task.id, { status: value })}
                    >
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="To Do">To Do</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="Done">Done</SelectItem>
                        </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="w-8 h-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                         <DropdownMenuItem>Edit Title</DropdownMenuItem>
                        <DropdownMenuItem>Reassign</DropdownMenuItem>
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
                                <AlertDialogAction onClick={() => handleTaskDelete(task.id, task.title)}>
                                    Delete
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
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

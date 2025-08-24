
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ProjectTask } from '@/lib/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusCircle } from 'lucide-react';

const taskSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
});

export function AddTaskDialog({ onTaskAdd }: { onTaskAdd: (task: Omit<ProjectTask, 'id' | 'order' | 'clientId'>) => void }) {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const form = useForm<z.infer<typeof taskSchema>>({
      resolver: zodResolver(taskSchema),
      defaultValues: {
        title: "",
      },
    });
  
    function onSubmit(values: z.infer<typeof taskSchema>) {
      const newTaskData: Omit<ProjectTask, 'id' | 'order'| 'clientId'> = {
        title: values.title,
        dueDate: new Date(),
        assignees: [],
        subtasks: [],
        comments: 0,
        attachments: 0,
      };
      onTaskAdd(newTaskData);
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

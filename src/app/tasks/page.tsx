import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';
import { format } from 'date-fns';

type Priority = 'High' | 'Medium' | 'Low';
type Status = 'To Do' | 'In Progress' | 'Done';

const tasks = [
  {
    id: 'TASK-001',
    title: 'Update Q3 financial report',
    assignee: {
      name: 'Alice Johnson',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'AJ',
    },
    dueDate: new Date('2024-08-15'),
    priority: 'High' as Priority,
    status: 'In Progress' as Status,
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
    priority: 'Medium' as Priority,
    status: 'To Do' as Status,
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
    priority: 'High' as Priority,
    status: 'Done' as Status,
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
    priority: 'Medium' as Priority,
    status: 'In Progress' as Status,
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
    priority: 'Low' as Priority,
    status: 'To Do' as Status,
  },
];

const priorityVariant: Record<Priority, 'destructive' | 'secondary' | 'default'> = {
    'High': 'destructive',
    'Medium': 'secondary',
    'Low': 'default'
};
const priorityClasses: Record<Priority, string> = {
    'High': 'border-red-500/50 bg-red-500/20 text-red-700 hover:bg-red-500/30',
    'Medium': 'border-yellow-500/50 bg-yellow-500/20 text-yellow-700 hover:bg-yellow-500/30',
    'Low': 'border-gray-500/50 bg-gray-500/20 text-gray-700 hover:bg-gray-500/30'
};
const statusClasses: Record<Status, string> = {
    'To Do': 'bg-gray-500/20 text-gray-700',
    'In Progress': 'bg-blue-500/20 text-blue-700',
    'Done': 'bg-green-500/20 text-green-700'
};

export default function InternalTasksPage() {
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
                    <Badge variant="outline" className={priorityClasses[task.priority]}>{task.priority}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={statusClasses[task.status]}>{task.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="w-8 h-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Edit Task</DropdownMenuItem>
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

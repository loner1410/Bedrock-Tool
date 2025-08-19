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

type Subtask = { id: string; title: string; completed: boolean };
type ProjectTask = {
  id: string;
  title:string;
  dueDate: Date;
  assignees: { avatarUrl: string; fallback: string; name: string }[];
  subtasks: Subtask[];
  comments: number;
  attachments: number;
};

const projectPipeline: {
  id: string;
  title: string;
  tasks: ProjectTask[];
}[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    tasks: [
      { id: 'p1', title: 'Design new dashboard layout', dueDate: new Date('2024-08-15'), assignees: [{ avatarUrl: 'https://placehold.co/40x40.png', fallback: 'DP', name: 'Diana' }], subtasks: [], comments: 0, attachments: 0 },
      { id: 'p2', title: 'Develop user authentication flow', dueDate: new Date('2024-08-20'), assignees: [], subtasks: [{id: 's1', title: 'API endpoints', completed: false}, {id: 's2', title: 'UI components', completed: false}], comments: 2, attachments: 1 },
    ],
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    tasks: [
      { id: 'p3', title: 'Build API for data integration', dueDate: new Date('2024-08-10'), assignees: [{ avatarUrl: 'https://placehold.co/40x40.png', fallback: 'CB', name: 'Charlie' }, { avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ', name: 'Alice' }], subtasks: [{id: 's3', title: 'Schema design', completed: true}, {id: 's4', title: 'Endpoint implementation', completed: true}, {id: 's5', title: 'Testing', completed: false}], comments: 5, attachments: 3 },
    ],
  },
  {
    id: 'in-review',
    title: 'In Review',
    tasks: [
      { id: 'p4', title: 'Create marketing landing page', dueDate: new Date('2024-08-05'), assignees: [{ avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW', name: 'Bob' }], subtasks: [{id: 's6', title: 'Copywriting', completed: true}, {id: 's7', title: 'Design mockups', completed: true}], comments: 1, attachments: 2 },
    ],
  },
  {
    id: 'completed',
    title: 'Completed',
    tasks: [],
  },
];

function ProjectTaskCard({ task }: { task: ProjectTask }) {
  const completedSubtasks = task.subtasks.filter((st) => st.completed).length;
  const progress = task.subtasks.length > 0 ? (completedSubtasks / task.subtasks.length) * 100 : 0;

  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-base font-medium">{task.title}</CardTitle>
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
            <Checkbox id={subtask.id} checked={subtask.completed} />
            <label htmlFor={subtask.id} className="text-sm">{subtask.title}</label>
          </div>
        ))}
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

export default function ProjectsKanbanPage() {
  return (
    <>
      <PageHeader title="Projects">
        <Button>
          <PlusCircle />
          <span>New Project</span>
        </Button>
      </PageHeader>
      <KanbanBoard>
        {projectPipeline.map((column) => (
          <KanbanColumn key={column.id} title={column.title} count={column.tasks.length}>
            {column.tasks.map((task) => (
              <ProjectTaskCard key={task.id} task={task} />
            ))}
          </KanbanColumn>
        ))}
      </KanbanBoard>
    </>
  );
}

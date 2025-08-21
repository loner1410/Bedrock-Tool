

export type Priority = 'High' | 'Medium' | 'Low';
export type Status = 'To Do' | 'In Progress' | 'Done';

export type Task = {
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

export type Client = {
  id: string;
  companyName: string;
  industry: string;
  city: string;
  website: string;
  companySize: string;
  mainOfficeAddress: string;
  projectStage?: string;
  salesStage?: string;
};

export type Deal = {
  id: string;
  title: string;
  companyName: string;
  value: number;
  pocName: string;
  industry: string;
  city: string;
  phoneNumber: string;
  intent: string;
  website: string;
  companySize: string;
  mainOfficeAddress: string;
  contact: {
    name: string;
    avatarUrl: string;
    fallback: string;
  };
  meetingDate?: Date;
  meetingNotes?: string;
  order: number;
};

export type SalesPipelineColumn = {
  id: string;
  title: string;
  deals: Deal[];
};

export type Subtask = { id: string; title: string; completed: boolean };
export type ProjectTask = {
  id: string;
  clientId: string;
  title: string;
  dueDate: Date;
  assignees: { avatarUrl: string; fallback: string; name: string }[];
  subtasks: Subtask[];
  comments: number;
  attachments: number;
  order: number;
};

export type ProjectPipelineColumn = {
  id: string;
  title: string;
  tasks: ProjectTask[];
};

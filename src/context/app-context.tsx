
'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Client, Deal, ProjectTask, SalesPipelineColumn, ProjectPipelineColumn, Task } from '@/lib/types';

// Initial Data
const initialClients: Client[] = [
  {
    id: 'CLI-001',
    companyName: 'Innovate Inc.',
    industry: 'Technology',
    city: 'San Francisco',
    website: 'innovate.com',
    companySize: '50-200',
    mainOfficeAddress: '123 Market St, San Francisco, CA 94103',
  },
  {
    id: 'CLI-002',
    companyName: 'Tech Solutions',
    industry: 'Software Development',
    city: 'New York',
    website: 'techsolutions.dev',
    companySize: '201-500',
    mainOfficeAddress: '456 Tech Ave, New York, NY 10001',
  },
];

const initialSalesPipeline: SalesPipelineColumn[] = [
  {
    id: 'proposal-sent',
    title: 'Proposal Sent',
    deals: [
        { id: 'd1', title: 'Website Redesign', companyName: 'Innovate Inc.', value: 25000, pocName: 'Alice Johnson', industry: 'Technology', city: 'San Francisco', phoneNumber: '123-456-7890', intent: 'New website launch', website: 'innovate.com', companySize: '50-200', mainOfficeAddress: '123 Market St, San Francisco, CA 94103', contact: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' } },
        { id: 'd2', title: 'Mobile App Development', companyName: 'Tech Solutions', value: 45000, pocName: 'Bob Williams', industry: 'Software', city: 'New York', phoneNumber: '234-567-8901', intent: 'Expand mobile presence', website: 'techsolutions.dev', companySize: '201-500', mainOfficeAddress: '456 Tech Ave, New York, NY 10001', contact: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW' } },
    ],
  },
  { id: 'meet-scheduled', title: 'Meet Scheduled', deals: [] },
  { id: 'proposal-development', title: 'Proposal Development', deals: [] },
  { id: 'negotiation', title: 'Negotiation', deals: [] },
  { id: 'closed-won', title: 'Closed Won', deals: [] },
  { id: 'closed-lost', title: 'Closed Lost', deals: [] },
];

const initialProjectPipeline: ProjectPipelineColumn[] = [
  { id: 'scoping', title: 'Scoping', tasks: [] },
  { id: 'planning', title: 'Planning', tasks: [] },
  { id: 'executing', title: 'Executing', tasks: [] },
  { id: 'pending-qc', title: 'Pending QC', tasks: [] },
  { id: 'closing', title: 'Closing', tasks: [] },
  { id: 'completed', title: 'Completed', tasks: [] },
];

const initialTasks: Task[] = [
  { id: 'TASK-001', title: 'Update Q3 financial report', assignee: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' }, dueDate: new Date('2024-08-15'), priority: 'High', status: 'In Progress' },
];


interface AppContextType {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  addClient: (client: Client) => void;
  salesPipeline: SalesPipelineColumn[];
  setSalesPipeline: React.Dispatch<React.SetStateAction<SalesPipelineColumn[]>>;
  addDeal: (deal: Deal) => void;
  projectPipeline: ProjectPipelineColumn[];
  setProjectPipeline: React.Dispatch<React.SetStateAction<ProjectPipelineColumn[]>>;
  addProject: (project: ProjectTask) => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  addTask: (task: Task) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [salesPipeline, setSalesPipeline] = useState<SalesPipelineColumn[]>(initialSalesPipeline);
  const [projectPipeline, setProjectPipeline] = useState<ProjectPipelineColumn[]>(initialProjectPipeline);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const addClient = (client: Client) => {
    setClients((prev) => [client, ...prev]);
  };

  const addDeal = (deal: Deal) => {
    setSalesPipeline((prev) => {
      const newPipeline = [...prev];
      newPipeline[0].deals.unshift(deal);
      return newPipeline;
    });
  };
  
  const addProject = (project: ProjectTask) => {
    setProjectPipeline((prev) => {
        const newPipeline = [...prev];
        const scopingColumn = newPipeline.find(col => col.id === 'scoping');
        if (scopingColumn) {
            scopingColumn.tasks.unshift(project);
        }
        return newPipeline;
    });
  };

  const addTask = (task: Task) => {
    setTasks((prev) => [task, ...prev]);
  };

  return (
    <AppContext.Provider value={{ 
        clients, setClients, addClient,
        salesPipeline, setSalesPipeline, addDeal,
        projectPipeline, setProjectPipeline, addProject,
        tasks, setTasks, addTask
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

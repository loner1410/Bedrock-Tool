
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Client, Deal, ProjectTask, SalesPipelineColumn, ProjectPipelineColumn, Task } from '@/lib/types';
import { stringify } from 'flatted';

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
  deleteClient: (clientId: string) => void;
  salesPipeline: SalesPipelineColumn[];
  setSalesPipeline: React.Dispatch<React.SetStateAction<SalesPipelineColumn[]>>;
  addDeal: (deal: Deal) => void;
  deleteDeal: (dealId: string) => void;
  projectPipeline: ProjectPipelineColumn[];
  setProjectPipeline: React.Dispatch<React.SetStateAction<ProjectPipelineColumn[]>>;
  addProject: (project: ProjectTask) => void;
  deleteProjectTask: (taskId: string) => void;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  addTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper function to load data from localStorage
const loadFromLocalStorage = <T,>(key: string, defaultValue: T, reviver?: (key: string, value: any) => any): T => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  try {
    const item = window.localStorage.getItem(key);
    if (item) {
      const parsed = JSON.parse(item, reviver);
      // Basic type check to ensure stored data matches expected structure
      if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null && Array.isArray(defaultValue) && defaultValue.length > 0) {
        const defaultKeys = Object.keys(defaultValue[0]);
        const parsedKeys = Object.keys(parsed[0]);
        if (defaultKeys.every(key => parsedKeys.includes(key))) {
          return parsed;
        }
      }
      if (Array.isArray(parsed) && parsed.length === 0 && Array.isArray(defaultValue)) {
        return parsed;
      }
      return defaultValue;
    }
    return defaultValue;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
};


export const AppProvider = ({ children }: { children: ReactNode }) => {
  
  // Date Revivers
  const dateReviver = (key: string, value: any) => {
    if (key === 'dueDate' || key === 'meetingDate') {
      if (typeof value === 'string') {
        const date = new Date(value);
        if (!isNaN(date.getTime())) {
          return date;
        }
      }
    }
    return value;
  };

  const [clients, setClients] = useState<Client[]>(() => loadFromLocalStorage('clients', initialClients));
  const [salesPipeline, setSalesPipeline] = useState<SalesPipelineColumn[]>(() => loadFromLocalStorage('salesPipeline', initialSalesPipeline, dateReviver));
  const [projectPipeline, setProjectPipeline] = useState<ProjectPipelineColumn[]>(() => loadFromLocalStorage('projectPipeline', initialProjectPipeline, dateReviver));
  const [tasks, setTasks] = useState<Task[]>(() => loadFromLocalStorage('tasks', initialTasks, dateReviver));


  useEffect(() => {
    localStorage.setItem('clients', stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('salesPipeline', stringify(salesPipeline));
  }, [salesPipeline]);

  useEffect(() => {
    localStorage.setItem('projectPipeline', stringify(projectPipeline));
  }, [projectPipeline]);

  useEffect(() => {
    localStorage.setItem('tasks', stringify(tasks));
  }, [tasks]);


  const addClient = (client: Client) => {
    setClients((prev) => [client, ...prev]);
  };

  const deleteClient = (clientId: string) => {
    setClients((prev) => prev.filter(client => client.id !== clientId));
  };

  const addDeal = (deal: Deal) => {
    setSalesPipeline((prev) => {
      const newPipeline = [...prev];
      newPipeline[0].deals.unshift(deal);
      return newPipeline;
    });
  };

  const deleteDeal = (dealId: string) => {
    setSalesPipeline((prev) => 
      prev.map(column => ({
        ...column,
        deals: column.deals.filter(deal => deal.id !== dealId)
      }))
    );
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

  const deleteProjectTask = (taskId: string) => {
    setProjectPipeline((prev) => 
      prev.map(column => ({
        ...column,
        tasks: column.tasks.filter(task => task.id !== taskId)
      }))
    );
  };

  const addTask = (task: Task) => {
    setTasks((prev) => [task, ...prev]);
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter(task => task.id !== taskId));
  };

  return (
    <AppContext.Provider value={{ 
        clients, setClients, addClient, deleteClient,
        salesPipeline, setSalesPipeline, addDeal, deleteDeal,
        projectPipeline, setProjectPipeline, addProject, deleteProjectTask,
        tasks, setTasks, addTask, deleteTask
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


'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, writeBatch, getDocs, setDoc, deleteDoc, updateDoc, query, orderBy, runTransaction, getDoc, where } from 'firebase/firestore';
import { Client, Deal, ProjectTask, SalesPipelineColumn, ProjectPipelineColumn, Task } from '@/lib/types';
import { DropResult } from 'react-beautiful-dnd';
import { useToast } from '@/hooks/use-toast';

// Initial Data structure for seeding
const initialClientsSeed: Omit<Client, 'id'>[] = [
  {
    companyName: 'Innovate Inc.',
    industry: 'Technology',
    city: 'San Francisco',
    website: 'innovate.com',
    companySize: '50-200',
    mainOfficeAddress: '123 Market St, San Francisco, CA 94103',
  },
  {
    companyName: 'Tech Solutions',
    industry: 'Software Development',
    city: 'New York',
    website: 'techsolutions.dev',
    companySize: '201-500',
    mainOfficeAddress: '456 Tech Ave, New York, NY 10001',
  },
];

const initialSalesPipelineSeed: Omit<SalesPipelineColumn, 'deals'>[] = [
    { id: 'proposal-sent', title: 'Proposal Sent' },
    { id: 'meet-scheduled', title: 'Meet Scheduled' },
    { id: 'proposal-development', title: 'Proposal Development' },
    { id: 'negotiation', title: 'Negotiation' },
    { id: 'closed-won', title: 'Closed Won' },
    { id: 'closed-lost', title: 'Closed Lost' },
];

const initialDealsSeed: Omit<Deal, 'id' | 'order'>[] = [
    { title: 'Website Redesign', companyName: 'Innovate Inc.', value: 25000, pocName: 'Alice Johnson', industry: 'Technology', city: 'San Francisco', phoneNumber: '123-456-7890', intent: 'New website launch', website: 'innovate.com', companySize: '50-200', mainOfficeAddress: '123 Market St, San Francisco, CA 94103', contact: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' } },
    { title: 'Mobile App Development', companyName: 'Tech Solutions', value: 45000, pocName: 'Bob Williams', industry: 'Software', city: 'New York', phoneNumber: '234-567-8901', intent: 'Expand mobile presence', website: 'techsolutions.dev', companySize: '201-500', mainOfficeAddress: '456 Tech Ave, New York, NY 10001', contact: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW' } },
];

const initialProjectPipelineSeed: Omit<ProjectPipelineColumn, 'tasks'>[] = [
    { id: 'scoping', title: 'Scoping' },
    { id: 'planning', title: 'Planning' },
    { id: 'executing', title: 'Executing' },
    { id: 'pending-qc', title: 'Pending QC' },
    { id: 'closing', title: 'Closing' },
    { id: 'completed', title: 'Completed' },
];

const initialTasksSeed: Omit<Task, 'id'>[] = [
  { title: 'Update Q3 financial report', assignee: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' }, dueDate: new Date('2024-08-15'), priority: 'High', status: 'In Progress' },
];

const serializeDates = (data: any): any => {
    if (data === null || typeof data !== 'object') {
        return data;
    }
    if (data instanceof Date) {
        return data;
    }
    if (Array.isArray(data)) {
        return data.map(serializeDates);
    }
    const newData: { [key: string]: any } = {};
    for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
            newData[key] = serializeDates(data[key]);
        }
    }
    return newData;
};

const deserializeDates = (data: any): any => {
    if (data === null || typeof data !== 'object') {
        return data;
    }
    if (data.seconds !== undefined && data.nanoseconds !== undefined && typeof data.toDate === 'function') {
        return data.toDate();
    }
    if (Array.isArray(data)) {
        return data.map(deserializeDates);
    }
    const newData: { [key: string]: any } = {};
    for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
            newData[key] = deserializeDates(data[key]);
        }
    }
    return newData;
};

const createClientSlug = (companyName: string): string => {
  return companyName
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove non-word characters
    .replace(/[\s_-]+/g, '-') // Replace spaces with a single dash
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing dashes
};

interface AppContextType {
  clients: Client[];
  addClient: (client: Omit<Client, 'id'>) => Promise<void>;
  deleteClient: (clientId: string) => Promise<void>;
  salesPipeline: SalesPipelineColumn[];
  addDeal: (deal: Omit<Deal, 'id' | 'order'>) => Promise<void>;
  updateDeal: (dealId: string, columnId: string, updatedData: Partial<Deal>) => Promise<void>;
  deleteDeal: (dealId: string, columnId: string) => Promise<void>;
  reorderSalesPipeline: (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => Promise<void>;
  handleDealWon: (deal: Deal, sourceColumnId: string) => Promise<void>;
  projectPipeline: ProjectPipelineColumn[];
  addProject: (project: Omit<ProjectTask, 'id' | 'order'>) => Promise<void>;
  updateProjectTask: (taskId: string, columnId: string, updatedData: Partial<ProjectTask>) => Promise<void>;
  deleteProjectTask: (taskId: string, columnId: string) => Promise<void>;
  reorderProjectPipeline: (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => Promise<void>;
  tasks: Task[];
  addTask: (task: Omit<Task, 'id'>) => Promise<void>;
  updateTask: (taskId: string, updatedData: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const seedInitialData = async () => {
    const configDocRef = doc(db, '_internal', 'app_config');
    const configDoc = await getDoc(configDocRef);

    if (!configDoc.exists()) {
        console.log("Seeding initial data...");
        const batch = writeBatch(db);

        const clientsCollection = collection(db, 'clients');
        initialClientsSeed.forEach((client) => {
            const slug = createClientSlug(client.companyName);
            const docRef = doc(clientsCollection, slug);
            batch.set(docRef, serializeDates({ ...client, id: slug }));
        });

        const salesPipelineCollection = collection(db, 'salesPipeline');
        initialSalesPipelineSeed.forEach(column => {
            const columnRef = doc(salesPipelineCollection, column.id);
            batch.set(columnRef, column);
        });

        initialDealsSeed.forEach((deal, index) => {
            const dealId = `DEAL-${Date.now() + index}`;
            const dealRef = doc(collection(db, 'salesPipeline', 'proposal-sent', 'deals'), dealId);
            batch.set(dealRef, serializeDates({ ...deal, id: dealId, order: index }));
        });

        const projectPipelineCollection = collection(db, 'projectPipeline');
        initialProjectPipelineSeed.forEach(column => {
            const columnRef = doc(projectPipelineCollection, column.id);
            batch.set(columnRef, column);
        });

        const tasksCollection = collection(db, 'tasks');
        initialTasksSeed.forEach((task, index) => {
            const taskId = `TASK-${String(index + 1).padStart(3, '0')}`;
            const docRef = doc(tasksCollection, taskId);
            batch.set(docRef, serializeDates({ ...task, id: taskId }));
        });
        
        batch.set(configDocRef, { isSeeded: true, seededAt: new Date() });

        await batch.commit();
        console.log("Seeding complete.");
    }
};

let isSeeding = false;
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [salesPipeline, setSalesPipeline] = useState<SalesPipelineColumn[]>([]);
  const [projectPipeline, setProjectPipeline] = useState<ProjectPipelineColumn[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const seed = async () => {
        if (!isSeeding) {
            isSeeding = true;
            await seedInitialData();
            isSeeding = false;
        }
    };
    seed();

    const unsubscribeClients = onSnapshot(collection(db, 'clients'), (snapshot) => {
      const clientsData = snapshot.docs.map(doc => deserializeDates(doc.data()) as Client);
      setClients(clientsData);
    });

    const salesPipelineOrder = initialSalesPipelineSeed.map(c => c.id);
    const unsubscribeSales = onSnapshot(collection(db, 'salesPipeline'), async (snapshot) => {
        const pipelineDataPromises = snapshot.docs.map(async (columnDoc) => {
            const columnData = deserializeDates(columnDoc.data()) as Omit<SalesPipelineColumn, 'deals'>;
            const dealsQuery = query(collection(db, 'salesPipeline', columnDoc.id, 'deals'), orderBy("order", "asc"));
            const dealsSnapshot = await getDocs(dealsQuery);
            const deals = dealsSnapshot.docs.map(dealDoc => deserializeDates(dealDoc.data()) as Deal);
            return { ...columnData, deals };
        });
        const pipelineData = await Promise.all(pipelineDataPromises);
        const orderedSalesPipeline = salesPipelineOrder.map(id => {
            const found = pipelineData.find(col => col.id === id);
            const initial = initialSalesPipelineSeed.find(col => col.id === id);
            return found || { id: initial!.id, title: initial!.title, deals: [] };
        }).filter(Boolean) as SalesPipelineColumn[];
        setSalesPipeline(orderedSalesPipeline);
    });

    const projectPipelineOrder = initialProjectPipelineSeed.map(c => c.id);
    const unsubscribeProjects = onSnapshot(collection(db, 'projectPipeline'), async (snapshot) => {
        const pipelineDataPromises = snapshot.docs.map(async (columnDoc) => {
            const columnData = deserializeDates(columnDoc.data()) as Omit<ProjectPipelineColumn, 'tasks'>;
            const tasksQuery = query(collection(db, 'projectPipeline', columnDoc.id, 'tasks'), orderBy("order", "asc"));
            const tasksSnapshot = await getDocs(tasksQuery);
            const tasks = tasksSnapshot.docs.map(taskDoc => deserializeDates(taskDoc.data()) as ProjectTask);
            return { ...columnData, tasks };
        });
        const pipelineData = await Promise.all(pipelineDataPromises);
        const orderedProjectPipeline = projectPipelineOrder.map(id => {
            const found = pipelineData.find(col => col.id === id);
            const initial = initialProjectPipelineSeed.find(col => col.id === id);
            return found || { id: initial!.id, title: initial!.title, tasks: [] };
        }).filter(Boolean) as ProjectPipelineColumn[];
        setProjectPipeline(orderedProjectPipeline);
    });

    const unsubscribeTasks = onSnapshot(collection(db, 'tasks'), (snapshot) => {
      const tasksData = snapshot.docs.map(doc => deserializeDates(doc.data()) as Task);
      setTasks(tasksData);
    });

    return () => {
      unsubscribeClients();
      unsubscribeSales();
      unsubscribeProjects();
      unsubscribeTasks();
    };
  }, []);

  const addClient = async (clientData: Omit<Client, 'id'>) => {
    const originalClients = JSON.parse(JSON.stringify(clients));
    const newId = createClientSlug(clientData.companyName);
    const client: Client = { ...clientData, id: newId };
    setClients(prev => [...prev, client]);
    try {
      const clientRef = doc(db, 'clients', client.id);
      await setDoc(clientRef, serializeDates(client));
    } catch (error) {
        console.error("Error adding client: ", error);
        setClients(originalClients);
        toast({ title: 'Error', description: 'Failed to add client.', variant: 'destructive' });
    }
  };
  
  const deleteClient = async (clientId: string) => {
    const originalClients = JSON.parse(JSON.stringify(clients));
    setClients(prev => prev.filter(c => c.id !== clientId));
    try {
        await deleteDoc(doc(db, 'clients', clientId));
    } catch (error) {
        console.error("Error deleting client: ", error);
        setClients(originalClients);
        toast({ title: 'Error', description: 'Failed to delete client.', variant: 'destructive' });
    }
  };

  const addDeal = async (dealData: Omit<Deal, 'id' | 'order'>) => {
    const originalPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const originalClients = JSON.parse(JSON.stringify(clients));
    
    // Optimistic UI Update
    const clientSlug = createClientSlug(dealData.companyName);
    let clientExists = clients.some(c => c.id === clientSlug);

    setSalesPipeline(prev => {
        const newPipeline = JSON.parse(JSON.stringify(prev));
        const targetColumn = newPipeline.find((c: SalesPipelineColumn) => c.id === 'proposal-sent');
        if (!targetColumn) return prev;
        const newOrder = targetColumn.deals.length;
        const newId = `DEAL-${Date.now()}`;
        const deal: Deal = { ...dealData, id: newId, order: newOrder };
        targetColumn.deals.push(deal);
        return newPipeline;
    });

    if (!clientExists) {
        const newClient: Client = {
            id: clientSlug,
            companyName: dealData.companyName,
            industry: dealData.industry,
            city: dealData.city,
            website: dealData.website,
            companySize: dealData.companySize,
            mainOfficeAddress: dealData.mainOfficeAddress,
        };
        setClients(prev => [...prev, newClient]);
    }

    try {
        const batch = writeBatch(db);
        const dealRef = doc(db, 'salesPipeline', 'proposal-sent', 'deals', `DEAL-${Date.now()}`);
        const newOrder = salesPipeline.find(c => c.id === 'proposal-sent')?.deals.length || 0;
        const deal: Deal = { ...dealData, id: dealRef.id, order: newOrder };
        batch.set(dealRef, serializeDates(deal));

        const clientRef = doc(db, 'clients', clientSlug);
        const clientDoc = await getDoc(clientRef);
        if (!clientDoc.exists()) {
            const newClientData: Client = {
                id: clientSlug,
                companyName: dealData.companyName,
                industry: dealData.industry,
                city: dealData.city,
                website: dealData.website,
                companySize: dealData.companySize,
                mainOfficeAddress: dealData.mainOfficeAddress,
            };
            batch.set(clientRef, serializeDates(newClientData));
        }

        await batch.commit();
    } catch (error) {
        console.error("Error adding deal and client: ", error);
        setSalesPipeline(originalPipeline);
        setClients(originalClients);
        toast({ title: 'Error', description: 'Failed to add deal.', variant: 'destructive' });
    }
  };

  const updateDeal = async (dealId: string, columnId: string, updatedData: Partial<Deal>) => {
    const originalPipeline = JSON.parse(JSON.stringify(salesPipeline));
    
    const newPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const targetColumn = newPipeline.find((c: SalesPipelineColumn) => c.id === columnId);
    if (targetColumn) {
        const dealIndex = targetColumn.deals.findIndex((d: Deal) => d.id === dealId);
        if (dealIndex > -1) {
            targetColumn.deals[dealIndex] = { ...targetColumn.deals[dealIndex], ...updatedData };
            setSalesPipeline(newPipeline);
        }
    }
    
    try {
        const dealRef = doc(db, 'salesPipeline', columnId, 'deals', dealId);
        await updateDoc(dealRef, serializeDates(updatedData));
    } catch (error) {
        console.error("Error updating deal: ", error);
        setSalesPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to update deal.', variant: 'destructive' });
    }
  };

  const deleteDeal = async (dealId: string, columnId: string) => {
    const originalPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const newPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const column = newPipeline.find((c) => c.id === columnId);
    if (!column) return;
    column.deals = column.deals.filter((d) => d.id !== dealId);
    setSalesPipeline(newPipeline);
    try {
      await deleteDoc(doc(db, 'salesPipeline', columnId, 'deals', dealId));
    } catch (error) {
      console.error("Error deleting deal: ", error);
      setSalesPipeline(originalPipeline);
      toast({ title: 'Error', description: 'Failed to delete deal.', variant: 'destructive' });
    }
  };
  
 const reorderSalesPipeline = async (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => {
    if (!destination) return;
    const originalPipeline = JSON.parse(JSON.stringify(salesPipeline));
    
    setSalesPipeline(prev => {
        const newPipeline = JSON.parse(JSON.stringify(prev));
        const sourceCol = newPipeline.find((c: SalesPipelineColumn) => c.id === source.droppableId);
        const destCol = newPipeline.find((c: SalesPipelineColumn) => c.id === destination!.droppableId);
        if (!sourceCol || !destCol) return prev;
        const [movedItem] = sourceCol.deals.splice(source.index, 1);
        destCol.deals.splice(destination!.index, 0, movedItem);
        return newPipeline;
    });

    try {
      await runTransaction(db, async (transaction) => {
        const sourceColRef = collection(db, 'salesPipeline', source.droppableId, 'deals');
        const destColRef = collection(db, 'salesPipeline', destination!.droppableId, 'deals');

        if (source.droppableId === destination.droppableId) {
          const q = query(destColRef, orderBy("order"));
          const snapshot = await getDocs(q);
          const deals = snapshot.docs.map(doc => doc.data() as Deal);
          const [movedItem] = deals.splice(source.index, 1);
          deals.splice(destination.index, 0, movedItem);
          deals.forEach((deal, index) => {
            transaction.update(doc(destColRef, deal.id), { order: index });
          });
        } else {
          const movedDealRef = doc(sourceColRef, draggableId);
          const movedDealDoc = await transaction.get(movedDealRef);
          if (!movedDealDoc.exists()) throw new Error("Document not found!");
          const movedDealData = movedDealDoc.data();
          transaction.delete(movedDealRef);
          
          const newDestDealRef = doc(destColRef, draggableId);
          transaction.set(newDestDealRef, { ...movedDealData, order: destination.index });

          const sourceQuery = query(sourceColRef, orderBy("order"));
          const sourceSnapshot = await getDocs(sourceQuery);
          sourceSnapshot.docs.forEach((doc, index) => {
              if (doc.id !== draggableId) {
                  transaction.update(doc.ref, { order: index });
              }
          });

          const destQuery = query(destColRef, orderBy("order"));
          const destSnapshot = await getDocs(destQuery);
          const destDeals = destSnapshot.docs.map(d => d.data() as Deal).filter(d => d.id !== draggableId);
          destDeals.splice(destination.index, 0, { ...movedDealData, order: destination.index } as Deal);
          destDeals.forEach((deal, index) => {
            transaction.update(doc(destColRef, deal.id), { order: index });
          });
        }
      });
    } catch (error) {
        console.error("Firestore transaction failed: ", error);
        setSalesPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to reorder deals.', variant: 'destructive' });
    }
  };

  const handleDealWon = async (deal: Deal, sourceColumnId: string) => {
    const originalSalesPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const originalProjectPipeline = JSON.parse(JSON.stringify(projectPipeline));
    const originalClients = JSON.parse(JSON.stringify(clients));
  
    const clientSlug = createClientSlug(deal.companyName);
    const clientRef = doc(db, 'clients', clientSlug);
    const sourceDealRef = doc(db, 'salesPipeline', sourceColumnId, 'deals', deal.id);
    const destDealRef = doc(db, 'salesPipeline', 'closed-won', 'deals', deal.id);
    const projectRef = doc(db, 'projectPipeline', 'scoping', 'tasks', `PROJ-${Date.now()}`);
  
    let clientCreated = false;
    let newProjectTask: ProjectTask | null = null;
  
    try {
      await runTransaction(db, async (transaction) => {
        const clientDoc = await transaction.get(clientRef);
        if (!clientDoc.exists()) {
          const newClientData: Client = {
            id: clientSlug,
            companyName: deal.companyName,
            industry: deal.industry,
            city: deal.city,
            website: deal.website,
            companySize: deal.companySize,
            mainOfficeAddress: deal.mainOfficeAddress,
          };
          transaction.set(clientRef, serializeDates(newClientData));
          clientCreated = true;
        }
  
        const dealDoc = await transaction.get(sourceDealRef);
        if (!dealDoc.exists()) throw new Error("Deal does not exist!");
        transaction.set(destDealRef, dealDoc.data());
        transaction.delete(sourceDealRef);
  
        const scopingTasksQuery = query(collection(db, 'projectPipeline', 'scoping', 'tasks'));
        const scopingTasksSnapshot = await getDocs(scopingTasksQuery);
        const newOrder = scopingTasksSnapshot.size;
  
        const taskData: Omit<ProjectTask, 'id' | 'order'> = {
          title: `New Project for ${deal.companyName}`,
          dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
          assignees: [{ name: 'PM', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'PM' }],
          subtasks: [
            { id: `st1-${deal.id}`, title: 'Define project scope', completed: false },
            { id: `st2-${deal.id}`, title: 'Set key milestones', completed: false },
            { id: `st3-${deal.id}`, title: 'Establish high-level timeline', completed: false },
          ],
          comments: 0,
          attachments: 0,
        };
        newProjectTask = { ...taskData, id: projectRef.id, order: newOrder };
        transaction.set(projectRef, serializeDates(newProjectTask));
      });
  
      // Optimistic UI updates
      setSalesPipeline(prev => {
        const newPipeline = JSON.parse(JSON.stringify(prev));
        const sourceCol = newPipeline.find(c => c.id === sourceColumnId);
        const destCol = newPipeline.find(c => c.id === 'closed-won');
        if (!sourceCol || !destCol) return prev;
  
        const dealIndex = sourceCol.deals.findIndex(d => d.id === deal.id);
        if (dealIndex > -1) {
          const [movedDeal] = sourceCol.deals.splice(dealIndex, 1);
          movedDeal.order = destCol.deals.length;
          destCol.deals.push(movedDeal);
        }
        return newPipeline;
      });
  
      if (clientCreated) {
        setClients(prev => [...prev, {
          id: clientSlug,
          companyName: deal.companyName,
          industry: deal.industry,
          city: deal.city,
          website: deal.website,
          companySize: deal.companySize,
          mainOfficeAddress: deal.mainOfficeAddress,
        }]);
      }
  
      if (newProjectTask) {
        const finalNewProjectTask = newProjectTask;
        setProjectPipeline(prev => {
          const newPipeline = JSON.parse(JSON.stringify(prev));
          const scopingCol = newPipeline.find(c => c.id === 'scoping');
          if (scopingCol) {
            scopingCol.tasks.push(finalNewProjectTask);
          }
          return newPipeline;
        });
      }
  
      toast({
        title: "Deal Won!",
        description: `Client "${deal.companyName}" ${clientCreated ? 'added and a new project created.' : 'found and a new project created.'}`,
      });
  
    } catch (error) {
      console.error("Failed to handle won deal:", error);
      setSalesPipeline(originalSalesPipeline);
      setProjectPipeline(originalProjectPipeline);
      setClients(originalClients);
      toast({ title: 'Error', description: 'Failed to process won deal.', variant: 'destructive' });
    }
  };
  
  const addProject = async (projectData: Omit<ProjectTask, 'id' | 'order'>) => {
    const originalPipeline = JSON.parse(JSON.stringify(projectPipeline));

    const newPipeline = JSON.parse(JSON.stringify(projectPipeline));
    const targetColumn = newPipeline.find((c: ProjectPipelineColumn) => c.id === 'scoping');
    if (!targetColumn) return;

    const newOrder = targetColumn.tasks.length;
    const newId = `PROJ-${Date.now()}`;
    const project: ProjectTask = { ...projectData, id: newId, order: newOrder };
    targetColumn.tasks.push(project);
    setProjectPipeline(newPipeline);
    
    try {
        const projectRef = doc(db, 'projectPipeline', 'scoping', 'tasks', project.id);
        await setDoc(projectRef, serializeDates(project));
    } catch (error) {
        console.error("Error adding project: ", error);
        setProjectPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to add project.', variant: 'destructive' });
    }
  };

  const updateProjectTask = async (taskId: string, columnId: string, updatedData: Partial<ProjectTask>) => {
    const originalPipeline = JSON.parse(JSON.stringify(projectPipeline));

    const newPipeline = JSON.parse(JSON.stringify(projectPipeline));
    const targetColumn = newPipeline.find((c: ProjectPipelineColumn) => c.id === columnId);
    if (targetColumn) {
        const taskIndex = targetColumn.tasks.findIndex((t: ProjectTask) => t.id === taskId);
        if (taskIndex > -1) {
            targetColumn.tasks[taskIndex] = { ...targetColumn.tasks[taskIndex], ...updatedData };
            setProjectPipeline(newPipeline);
        }
    }

    try {
        const taskRef = doc(db, 'projectPipeline', columnId, 'tasks', taskId);
        await updateDoc(taskRef, serializeDates(updatedData));
    } catch (error) {
        console.error("Error updating project task: ", error);
        setProjectPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to update task.', variant: 'destructive' });
    }
  };

  const deleteProjectTask = async (taskId: string, columnId: string) => {
    const originalPipeline = JSON.parse(JSON.stringify(projectPipeline));
    const newPipeline = JSON.parse(JSON.stringify(projectPipeline));
    const column = newPipeline.find((c) => c.id === columnId);
    if (!column) return;
    column.tasks = column.tasks.filter((t) => t.id !== taskId);
    setProjectPipeline(newPipeline);
    try {
        await deleteDoc(doc(db, 'projectPipeline', columnId, 'tasks', taskId));
    } catch (error) {
        console.error("Error deleting project task: ", error);
        setProjectPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to delete task.', variant: 'destructive' });
    }
  };
  
 const reorderProjectPipeline = async (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => {
    if (!destination) return;
    const originalPipeline = JSON.parse(JSON.stringify(projectPipeline));
    
    setProjectPipeline(prev => {
        const newPipeline = JSON.parse(JSON.stringify(prev));
        const sourceCol = newPipeline.find((c: ProjectPipelineColumn) => c.id === source.droppableId);
        const destCol = newPipeline.find((c: ProjectPipelineColumn) => c.id === destination!.droppableId);
        if (!sourceCol || !destCol) return prev;
        const [movedItem] = sourceCol.tasks.splice(source.index, 1);
        destCol.tasks.splice(destination!.index, 0, movedItem);
        return newPipeline;
    });

    try {
      await runTransaction(db, async (transaction) => {
        const sourceColRef = collection(db, 'projectPipeline', source.droppableId, 'tasks');
        const destColRef = collection(db, 'projectPipeline', destination!.droppableId, 'tasks');
        if (source.droppableId === destination!.droppableId) {
            const q = query(destColRef, orderBy("order"));
            const snapshot = await getDocs(q);
            const tasks = snapshot.docs.map(doc => doc.data() as ProjectTask);
            const [movedItem] = tasks.splice(source.index, 1);
            tasks.splice(destination.index, 0, movedItem);
            tasks.forEach((task, index) => {
                transaction.update(doc(destColRef, task.id), { order: index });
            });
        } else {
            const movedTaskRef = doc(sourceColRef, draggableId);
            const movedTaskDoc = await transaction.get(movedTaskRef);
            if (!movedTaskDoc.exists()) throw new Error("Document not found!");
            const movedTaskData = movedTaskDoc.data();
            
            transaction.delete(movedTaskRef);
            
            const newDestTaskRef = doc(destColRef, draggableId);
            transaction.set(newDestTaskRef, { ...movedTaskData, order: destination.index });

            const sourceQuery = query(sourceColRef, orderBy("order"));
            const sourceSnapshot = await getDocs(sourceQuery);
            sourceSnapshot.docs.forEach((doc, index) => {
                if (doc.id !== draggableId) {
                    transaction.update(doc.ref, { order: index });
                }
            });

            const destQuery = query(destColRef, orderBy("order"));
            const destSnapshot = await getDocs(destQuery);
            const destTasks = destSnapshot.docs.map(d => d.data() as ProjectTask).filter(d => d.id !== draggableId);
            destTasks.splice(destination.index, 0, { ...movedTaskData, order: destination.index } as ProjectTask);
            destTasks.forEach((task, index) => {
              transaction.update(doc(destColRef, task.id), { order: index });
            });
        }
      });
    } catch (error) {
        console.error("Firestore transaction failed: ", error);
        setProjectPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to reorder tasks.', variant: 'destructive' });
    }
  };

  const addTask = async (taskData: Omit<Task, 'id'>) => {
    const originalTasks = JSON.parse(JSON.stringify(tasks));
    const newId = `TASK-${Date.now()}`;
    const task: Task = { ...taskData, id: newId };
    setTasks(prev => [...prev, task]);

    try {
        const taskRef = doc(db, 'tasks', task.id);
        await setDoc(taskRef, serializeDates(task));
    } catch (error) {
        console.error("Error adding task: ", error);
        setTasks(originalTasks);
        toast({ title: 'Error', description: 'Failed to add task.', variant: 'destructive' });
    }
  };

  const updateTask = async (taskId: string, updatedData: Partial<Task>) => {
    const originalTasks = JSON.parse(JSON.stringify(tasks));
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updatedData } : t));
    
    try {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, serializeDates(updatedData));
    } catch (error) {
        console.error("Error updating task: ", error);
        setTasks(originalTasks);
        toast({ title: 'Error', description: 'Failed to update task.', variant: 'destructive' });
    }
  };

  const deleteTask = async (taskId: string) => {
    const originalTasks = JSON.parse(JSON.stringify(tasks));
    setTasks(prev => prev.filter(task => task.id !== taskId));
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      console.error("Error deleting task: ", error);
      setTasks(originalTasks);
      toast({ title: 'Error', description: 'Failed to delete task.', variant: 'destructive' });
    }
  };

  return (
    <AppContext.Provider value={{
      clients, addClient, deleteClient,
      salesPipeline, addDeal, updateDeal, deleteDeal, reorderSalesPipeline, handleDealWon,
      projectPipeline, addProject, updateProjectTask, deleteProjectTask, reorderProjectPipeline,
      tasks, addTask, updateTask, deleteTask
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

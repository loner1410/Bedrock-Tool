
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

interface AppContextType {
  clients: Client[];
  addClient: (client: Omit<Client, 'id'>) => Promise<void>;
  deleteClient: (clientId: string) => Promise<void>;
  salesPipeline: SalesPipelineColumn[];
  addDeal: (deal: Omit<Deal, 'id' | 'order'>) => Promise<void>;
  updateDeal: (dealId: string, columnId: string, updatedData: Partial<Deal>) => Promise<void>;
  deleteDeal: (dealId: string, columnId: string) => Promise<void>;
  reorderSalesPipeline: (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => Promise<void>;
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
        initialClientsSeed.forEach((client, index) => {
            const docRef = doc(clientsCollection, `CLI-${String(index + 1).padStart(3, '0')}`);
            batch.set(docRef, serializeDates({ ...client, id: `CLI-${String(index + 1).padStart(3, '0')}` }));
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
    const originalClients = [...clients];
    const newId = `CLI-${Date.now()}`;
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
    
    const newPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const targetColumn = newPipeline.find((c: SalesPipelineColumn) => c.id === 'proposal-sent');
    if (!targetColumn) {
        console.error("Default column not found!");
        return;
    }
    const newOrder = targetColumn.deals.length;
    const newId = `DEAL-${Date.now()}`;
    const deal: Deal = { ...dealData, id: newId, order: newOrder };
    targetColumn.deals.push(deal);
    setSalesPipeline(newPipeline);
    
    try {
        const dealRef = doc(db, 'salesPipeline', 'proposal-sent', 'deals', deal.id);
        await setDoc(dealRef, serializeDates(deal));
    } catch (error) {
        console.error("Error adding deal: ", error);
        setSalesPipeline(originalPipeline);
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
    const column = newPipeline.find((c: SalesPipelineColumn) => c.id === columnId);
    if (!column) return;
    
    const dealIndex = column.deals.findIndex((d: Deal) => d.id === dealId);
    if (dealIndex === -1) return;

    column.deals.splice(dealIndex, 1);
    column.deals.forEach((d: Deal, i: number) => d.order = i);
    setSalesPipeline(newPipeline);
    
    try {
        const batch = writeBatch(db);
        const dealRef = doc(db, 'salesPipeline', columnId, 'deals', dealId);
        batch.delete(dealRef);

        const remainingDeals = column.deals;
        remainingDeals.forEach((deal, index) => {
            const docRef = doc(db, 'salesPipeline', columnId, 'deals', deal.id);
            batch.update(docRef, { order: index });
        });
        await batch.commit();
    } catch (error) {
        console.error("Error deleting deal: ", error);
        setSalesPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to delete deal.', variant: 'destructive' });
    }
  };
  
  const reorderSalesPipeline = async (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => {
    if (!destination) return;
    const originalPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const originalClients = JSON.parse(JSON.stringify(clients));
    
    const newPipeline = JSON.parse(JSON.stringify(salesPipeline));
    const sourceCol = newPipeline.find((c: SalesPipelineColumn) => c.id === source.droppableId);
    const destCol = newPipeline.find((c: SalesPipelineColumn) => c.id === destination.droppableId);
    if (!sourceCol || !destCol) return;
    const [movedItem] = sourceCol.deals.splice(source.index, 1);
    destCol.deals.splice(destination.index, 0, movedItem);
    sourceCol.deals.forEach((deal: Deal, index: number) => deal.order = index);
    destCol.deals.forEach((deal: Deal, index: number) => deal.order = index);
    setSalesPipeline(newPipeline);
    
    let wasClientAdded = false;
    if (destination.droppableId === 'closed-won' && source.droppableId !== 'closed-won') {
        const clientExists = clients.some(c => c.companyName === movedItem.companyName);
        if (!clientExists) {
            const newId = `CLI-${Date.now()}`;
            const newClient: Client = {
                id: newId,
                companyName: movedItem.companyName,
                industry: movedItem.industry,
                city: movedItem.city,
                website: movedItem.website,
                companySize: movedItem.companySize,
                mainOfficeAddress: movedItem.mainOfficeAddress,
            };
            setClients(prev => [...prev, newClient]);
            wasClientAdded = true;
        }
    }
    
    try {
        await runTransaction(db, async (transaction) => {
            const sourceColRef = collection(db, 'salesPipeline', source.droppableId, 'deals');
            const destColRef = collection(db, 'salesPipeline', destination.droppableId, 'deals');
            
            if (source.droppableId === destination.droppableId) {
                const q = query(sourceColRef, orderBy("order", "asc"));
                const snapshot = await getDocs(q);
                const deals = snapshot.docs.map(doc => doc.data() as Deal);
                const [moved] = deals.splice(source.index, 1);
                deals.splice(destination.index, 0, moved);

                deals.forEach((deal, index) => {
                    const docRef = doc(sourceColRef, deal.id);
                    transaction.update(docRef, { order: index });
                });
            } else {
                const movedDealRef = doc(db, 'salesPipeline', source.droppableId, 'deals', draggableId);
                const movedDealDoc = await transaction.get(movedDealRef);
                if (!movedDealDoc.exists()) throw new Error("Document not found!");
                const movedDealData = movedDealDoc.data() as Deal;

                transaction.delete(movedDealRef);
                const newDealRef = doc(destColRef, draggableId);
                transaction.set(newDealRef, { ...movedDealData, order: destination.index });

                const sourceQuery = query(sourceColRef, orderBy("order", "asc"));
                const sourceSnapshot = await getDocs(sourceQuery);
                sourceSnapshot.docs.forEach((doc, index) => {
                    transaction.update(doc.ref, { order: index });
                });

                const destQuery = query(destColRef, orderBy("order", "asc"));
                const destSnapshot = await getDocs(destQuery);
                const destDeals = destSnapshot.docs.map(d => d.data() as Deal).filter(d => d.id !== draggableId);
                destDeals.splice(destination.index, 0, movedDealData);

                destDeals.forEach((deal, index) => {
                    const docRef = doc(destColRef, deal.id);
                    transaction.update(docRef, { order: index });
                });

                if (destination.droppableId === 'closed-won' && source.droppableId !== 'closed-won') {
                    const clientsRef = collection(db, "clients");
                    const q = query(clientsRef, where("companyName", "==", movedDealData.companyName));
                    const existingClientSnapshot = await getDocs(q);
                    
                    if (existingClientSnapshot.empty) {
                        const newClientId = `CLI-${Date.now()}`;
                        const clientRef = doc(clientsRef, newClientId);
                        transaction.set(clientRef, serializeDates({
                            id: newClientId,
                            companyName: movedDealData.companyName,
                            industry: movedDealData.industry,
                            city: movedDealData.city,
                            website: movedDealData.website,
                            companySize: movedDealData.companySize,
                            mainOfficeAddress: movedDealData.mainOfficeAddress,
                        }));
                    }
                    
                    const newProjectId = `PROJ-${Date.now()}`;
                    const projectRef = doc(db, 'projectPipeline', 'scoping', 'tasks', newProjectId);
                    transaction.set(projectRef, serializeDates({
                        id: newProjectId,
                        order: 0, 
                        title: `New Project for ${movedDealData.companyName}`,
                        dueDate: new Date(new Date().setDate(new Date().getDate() + 30)),
                        assignees: [{ name: 'PM', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'PM' }],
                        subtasks: [
                            { id: `st1-${newProjectId}`, title: 'Define project scope', completed: false },
                            { id: `st2-${newProjectId}`, title: 'Set key milestones', completed: false },
                            { id: `st3-${newProjectId}`, title: 'Establish high-level timeline', completed: false },
                        ],
                        comments: 0,
                        attachments: 0,
                    }));
                }
            }
        });

        if (destination.droppableId === 'closed-won' && source.droppableId !== 'closed-won') {
            toast({
                title: "Deal Won!",
                description: `${wasClientAdded ? `New client "${movedItem.companyName}" created.` : `Existing client "${movedItem.companyName}" used.`} A new project has also been created.`,
            });
        }
    } catch (error) {
        console.error("Firestore transaction failed: ", error);
        setSalesPipeline(originalPipeline);
        if (wasClientAdded) setClients(originalClients);
        toast({ title: 'Error', description: 'Failed to reorder deals.', variant: 'destructive' });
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
    const column = newPipeline.find((c: ProjectPipelineColumn) => c.id === columnId);
    if (!column) return;
    
    const taskIndex = column.tasks.findIndex((t: ProjectTask) => t.id === taskId);
    if (taskIndex === -1) return;

    column.tasks.splice(taskIndex, 1);
    column.tasks.forEach((t: ProjectTask, i: number) => t.order = i);
    setProjectPipeline(newPipeline);

    try {
        const batch = writeBatch(db);
        const taskRef = doc(db, 'projectPipeline', columnId, 'tasks', taskId);
        batch.delete(taskRef);

        const remainingTasks = column.tasks;
        remainingTasks.forEach((task, index) => {
            const docRef = doc(db, 'projectPipeline', columnId, 'tasks', task.id);
            batch.update(docRef, { order: index });
        });
        await batch.commit();
    } catch (error) {
        console.error("Error deleting project task: ", error);
        setProjectPipeline(originalPipeline);
        toast({ title: 'Error', description: 'Failed to delete task.', variant: 'destructive' });
    }
  };
  
  const reorderProjectPipeline = async (
    source: DropResult['source'],
    destination: DropResult['destination'],
    draggableId: string
  ) => {
    if (!destination) return;
    const originalPipeline = JSON.parse(JSON.stringify(projectPipeline));
    
    // Optimistic UI update
    const newPipeline = JSON.parse(JSON.stringify(projectPipeline));
    const sourceCol = newPipeline.find((c: ProjectPipelineColumn) => c.id === source.droppableId);
    const destCol = newPipeline.find((c: ProjectPipelineColumn) => c.id === destination.droppableId);
    if (!sourceCol || !destCol) return;
    const [movedItem] = sourceCol.tasks.splice(source.index, 1);
    destCol.tasks.splice(destination.index, 0, movedItem);
    sourceCol.tasks.forEach((task: ProjectTask, index: number) => task.order = index);
    destCol.tasks.forEach((task: ProjectTask, index: number) => task.order = index);
    setProjectPipeline(newPipeline);

    try {
        await runTransaction(db, async (transaction) => {
            const sourceColRef = collection(db, 'projectPipeline', source.droppableId, 'tasks');
            const destColRef = collection(db, 'projectPipeline', destination.droppableId, 'tasks');

            if (source.droppableId === destination.droppableId) {
                const q = query(sourceColRef, orderBy("order", "asc"));
                const snapshot = await getDocs(q);
                const tasks = snapshot.docs.map(doc => doc.data() as ProjectTask);
                const [moved] = tasks.splice(source.index, 1);
                tasks.splice(destination.index, 0, moved);

                tasks.forEach((task, index) => {
                    const docRef = doc(sourceColRef, task.id);
                    transaction.update(docRef, { order: index });
                });
            } else {
                const movedTaskRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', draggableId);
                const movedTaskDoc = await transaction.get(movedTaskRef);
                if (!movedTaskDoc.exists()) throw new Error("Document not found!");
                const movedTaskData = movedTaskDoc.data() as ProjectTask;

                transaction.delete(movedTaskRef);
                const newTaskRef = doc(destColRef, draggableId);
                transaction.set(newTaskRef, { ...movedTaskData, order: destination.index });
                
                const sourceQuery = query(sourceColRef, orderBy("order", "asc"));
                const sourceSnapshot = await getDocs(sourceQuery);
                sourceSnapshot.docs.forEach((doc, index) => {
                    transaction.update(doc.ref, { order: index });
                });

                const destQuery = query(destColRef, orderBy("order", "asc"));
                const destSnapshot = await getDocs(destQuery);
                const destTasks = destSnapshot.docs.map(d => d.data() as ProjectTask).filter(d => d.id !== draggableId);
                destTasks.splice(destination.index, 0, movedTaskData);
                destTasks.forEach((task, index) => {
                    const docRef = doc(destColRef, task.id);
                    transaction.update(docRef, { order: index });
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
      salesPipeline, addDeal, updateDeal, deleteDeal, reorderSalesPipeline,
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

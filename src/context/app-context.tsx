
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, writeBatch, getDocs, setDoc, deleteDoc, updateDoc, query, orderBy, runTransaction } from 'firebase/firestore';
import { Client, Deal, ProjectTask, SalesPipelineColumn, ProjectPipelineColumn, Task } from '@/lib/types';
import { DropResult } from 'react-beautiful-dnd';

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

const initialSalesPipeline: Omit<SalesPipelineColumn, 'deals'>[] = [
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

const initialProjectPipeline: Omit<ProjectPipelineColumn, 'tasks'>[] = [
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
  const clientsCollection = collection(db, 'clients');
  const clientsSnapshot = await getDocs(clientsCollection);
  if (clientsSnapshot.empty) {
    console.log("Seeding initial data...");
    const batch = writeBatch(db);
    
    initialClientsSeed.forEach((client, index) => {
      const docRef = doc(clientsCollection, `CLI-${String(index + 1).padStart(3, '0')}`);
      batch.set(docRef, serializeDates({ ...client, id: `CLI-${String(index + 1).padStart(3, '0')}` }));
    });

    const salesPipelineCollection = collection(db, 'salesPipeline');
    initialSalesPipeline.forEach(column => {
        const columnRef = doc(salesPipelineCollection, column.id);
        batch.set(columnRef, column); 
    });
    
    initialDealsSeed.forEach((deal, index) => {
        const dealId = `DEAL-${Date.now() + index}`;
        const dealRef = doc(collection(db, 'salesPipeline', 'proposal-sent', 'deals'), dealId);
        batch.set(dealRef, serializeDates({ ...deal, id: dealId, order: index }));
    });

    const projectPipelineCollection = collection(db, 'projectPipeline');
    initialProjectPipeline.forEach(column => {
        const columnRef = doc(projectPipelineCollection, column.id);
        batch.set(columnRef, column);
    });

    const tasksCollection = collection(db, 'tasks');
    initialTasksSeed.forEach((task, index) => {
      const taskId = `TASK-${String(index + 1).padStart(3, '0')}`;
      const docRef = doc(tasksCollection, taskId);
      batch.set(docRef, serializeDates({ ...task, id: taskId }));
    });

    await batch.commit();
    console.log("Seeding complete.");
  }
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [salesPipeline, setSalesPipeline] = useState<SalesPipelineColumn[]>([]);
  const [projectPipeline, setProjectPipeline] = useState<ProjectPipelineColumn[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const seedingRef = useRef(false);

  useEffect(() => {
    if (!seedingRef.current) {
        seedingRef.current = true;
        seedInitialData();
    }

    const unsubscribeClients = onSnapshot(collection(db, 'clients'), (snapshot) => {
      const clientsData = snapshot.docs.map(doc => deserializeDates(doc.data()) as Client);
      setClients(clientsData);
    });

    const salesPipelineOrder = initialSalesPipeline.map(c => c.id);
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
            const initial = initialSalesPipeline.find(col => col.id === id);
            return found || { id: initial!.id, title: initial!.title, deals: [] };
        }).filter(Boolean) as SalesPipelineColumn[];
        setSalesPipeline(orderedSalesPipeline);
    });

    const projectPipelineOrder = initialProjectPipeline.map(c => c.id);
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
            const initial = initialProjectPipeline.find(col => col.id === id);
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
    const newId = `CLI-${Date.now()}`;
    const client: Client = { ...clientData, id: newId };
    const clientRef = doc(db, 'clients', client.id);
    await setDoc(clientRef, serializeDates(client));
  };
  
  const deleteClient = async (clientId: string) => {
    await deleteDoc(doc(db, 'clients', clientId));
  };

  const addDeal = async (dealData: Omit<Deal, 'id' | 'order'>) => {
    const targetColumn = salesPipeline.find(c => c.id === 'proposal-sent');
    if (!targetColumn) {
        console.error("Default column not found!");
        return;
    }
    const newOrder = targetColumn.deals.length;
    const newId = `DEAL-${Date.now()}`;
    const deal: Deal = { ...dealData, id: newId, order: newOrder };
    const dealRef = doc(db, 'salesPipeline', 'proposal-sent', 'deals', deal.id);
    await setDoc(dealRef, serializeDates(deal));
  };

  const updateDeal = async (dealId: string, columnId: string, updatedData: Partial<Deal>) => {
    const dealRef = doc(db, 'salesPipeline', columnId, 'deals', dealId);
    await updateDoc(dealRef, serializeDates(updatedData));
  };

  const deleteDeal = async (dealId: string, columnId: string) => {
    try {
        const batch = writeBatch(db);
        const dealRef = doc(db, 'salesPipeline', columnId, 'deals', dealId);
        batch.delete(dealRef);

        const targetColumn = salesPipeline.find(c => c.id === columnId);
        if (targetColumn) {
            const remainingDeals = targetColumn.deals.filter(d => d.id !== dealId);
            remainingDeals.forEach((deal, index) => {
                const docRef = doc(db, 'salesPipeline', columnId, 'deals', deal.id);
                batch.update(docRef, { order: index });
            });
        }
        await batch.commit();
    } catch (error) {
        console.error("Error deleting deal: ", error);
    }
  };
  
const reorderSalesPipeline = async (
    source: DropResult['source'],
    destination: DropResult['destination'],
    draggableId: string
) => {
    if (!destination) return;
    try {
        await runTransaction(db, async (transaction) => {
            if (source.droppableId === destination.droppableId) {
                // Same column reorder
                const columnRef = collection(db, 'salesPipeline', source.droppableId, 'deals');
                const q = query(columnRef, orderBy('order'));
                const snapshot = await getDocs(q); // Use getDocs with query inside transaction if needed, but it's better to read outside
                let deals = snapshot.docs.map(d => d.data() as Deal);
                
                const [movedDeal] = deals.splice(source.index, 1);
                deals.splice(destination.index, 0, movedDeal);

                deals.forEach((deal, index) => {
                    const docRef = doc(db, 'salesPipeline', source.droppableId, 'deals', deal.id);
                    transaction.update(docRef, { order: index });
                });
            } else {
                // Different column move
                const sourceColRef = doc(db, 'salesPipeline', source.droppableId);
                const destColRef = doc(db, 'salesPipeline', destination.droppableId);
                
                const movedDealRef = doc(sourceColRef, 'deals', draggableId);
                const movedDealDoc = await transaction.get(movedDealRef);
                if (!movedDealDoc.exists()) throw new Error("Document not found!");
                const movedDealData = movedDealDoc.data();

                transaction.delete(movedDealRef);
                
                const newDealRef = doc(destColRef, 'deals', draggableId);
                transaction.set(newDealRef, movedDealData);

                // Re-order source column (can be optimized by getting docs outside transaction)
                 const sourceDealsSnapshot = await getDocs(query(collection(db, 'salesPipeline', source.droppableId, 'deals'), orderBy('order')));
                 sourceDealsSnapshot.docs
                    .map(d => d.data() as Deal)
                    .filter(d => d.id !== draggableId)
                    .forEach((deal, index) => {
                        const docRef = doc(db, 'salesPipeline', source.droppableId, 'deals', deal.id);
                        transaction.update(docRef, { order: index });
                    });

                // Re-order destination column (can be optimized)
                const destDealsSnapshot = await getDocs(query(collection(db, 'salesPipeline', destination.droppableId, 'deals'), orderBy('order')));
                let destDeals = destDealsSnapshot.docs.map(d => d.data() as Deal);
                destDeals.splice(destination.index, 0, movedDealData as Deal);
                
                destDeals.forEach((deal, index) => {
                    const docRef = doc(db, 'salesPipeline', destination.droppableId, 'deals', deal.id);
                    transaction.update(docRef, { order: index });
                });
            }
        });
    } catch (error) {
        console.error("Firestore transaction failed: ", error);
    }
};

  
  const addProject = async (projectData: Omit<ProjectTask, 'id' | 'order'>) => {
    const targetColumn = projectPipeline.find(c => c.id === 'scoping');
    if (!targetColumn) return;
    const newOrder = targetColumn.tasks.length;
    const newId = `PROJ-${Date.now()}`;
    const project: ProjectTask = { ...projectData, id: newId, order: newOrder };
    const projectRef = doc(db, 'projectPipeline', 'scoping', 'tasks', project.id);
    await setDoc(projectRef, serializeDates(project));
  };

  const updateProjectTask = async (taskId: string, columnId: string, updatedData: Partial<ProjectTask>) => {
    const taskRef = doc(db, 'projectPipeline', columnId, 'tasks', taskId);
    await updateDoc(taskRef, serializeDates(updatedData));
  };

  const deleteProjectTask = async (taskId: string, columnId: string) => {
    try {
        const batch = writeBatch(db);
        const taskRef = doc(db, 'projectPipeline', columnId, 'tasks', taskId);
        batch.delete(taskRef);

        const targetColumn = projectPipeline.find(c => c.id === columnId);
        if (targetColumn) {
            const remainingTasks = targetColumn.tasks.filter(t => t.id !== taskId);
            remainingTasks.forEach((task, index) => {
                const docRef = doc(db, 'projectPipeline', columnId, 'tasks', task.id);
                batch.update(docRef, { order: index });
            });
        }
        await batch.commit();
    } catch (error) {
        console.error("Error deleting project task: ", error);
    }
  };
  
const reorderProjectPipeline = async (
    source: DropResult['source'],
    destination: DropResult['destination'],
    draggableId: string
) => {
    if (!destination) return;
    try {
        await runTransaction(db, async (transaction) => {
             if (source.droppableId === destination.droppableId) {
                // Same column reorder
                const columnRef = collection(db, 'projectPipeline', source.droppableId, 'tasks');
                const q = query(columnRef, orderBy('order'));
                const snapshot = await getDocs(q);
                let tasks = snapshot.docs.map(d => d.data() as ProjectTask);
                
                const [movedTask] = tasks.splice(source.index, 1);
                tasks.splice(destination.index, 0, movedTask);

                tasks.forEach((task, index) => {
                    const docRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
                    transaction.update(docRef, { order: index });
                });
            } else {
                // Different column move
                const sourceColRef = doc(db, 'projectPipeline', source.droppableId);
                const destColRef = doc(db, 'projectPipeline', destination.droppableId);
                
                const movedTaskRef = doc(sourceColRef, 'tasks', draggableId);
                const movedTaskDoc = await transaction.get(movedTaskRef);
                if (!movedTaskDoc.exists()) throw new Error("Document not found!");
                const movedTaskData = movedTaskDoc.data();

                transaction.delete(movedTaskRef);
                
                const newTaskRef = doc(destColRef, 'tasks', draggableId);
                transaction.set(newTaskRef, movedTaskData);

                // Re-order source column
                const sourceTasksSnapshot = await getDocs(query(collection(db, 'projectPipeline', source.droppableId, 'tasks'), orderBy('order')));
                sourceTasksSnapshot.docs
                    .map(d => d.data() as ProjectTask)
                    .filter(d => d.id !== draggableId)
                    .forEach((task, index) => {
                        const docRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
                        transaction.update(docRef, { order: index });
                    });

                // Re-order destination column
                const destTasksSnapshot = await getDocs(query(collection(db, 'projectPipeline', destination.droppableId, 'tasks'), orderBy('order')));
                let destTasks = destTasksSnapshot.docs.map(d => d.data() as ProjectTask);
                destTasks.splice(destination.index, 0, movedTaskData as ProjectTask);
                
                destTasks.forEach((task, index) => {
                    const docRef = doc(db, 'projectPipeline', destination.droppableId, 'tasks', task.id);
                    transaction.update(docRef, { order: index });
                });
            }
        });
    } catch (error) {
        console.error("Firestore transaction failed: ", error);
    }
};


  const addTask = async (taskData: Omit<Task, 'id'>) => {
    const newId = `TASK-${Date.now()}`;
    const task: Task = { ...taskData, id: newId };
    const taskRef = doc(db, 'tasks', task.id);
    await setDoc(taskRef, serializeDates(task));
  };

  const updateTask = async (taskId: string, updatedData: Partial<Task>) => {
    const taskRef = doc(db, 'tasks', taskId);
    await updateDoc(taskRef, serializeDates(updatedData));
  };

  const deleteTask = async (taskId: string) => {
    await deleteDoc(doc(db, 'tasks', taskId));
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

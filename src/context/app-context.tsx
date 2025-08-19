
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, writeBatch, getDocs, setDoc, deleteDoc, DocumentData, QueryDocumentSnapshot, query, where, getDoc, runTransaction, orderBy } from 'firebase/firestore';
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
            { id: 'd1', title: 'Website Redesign', companyName: 'Innovate Inc.', value: 25000, pocName: 'Alice Johnson', industry: 'Technology', city: 'San Francisco', phoneNumber: '123-456-7890', intent: 'New website launch', website: 'innovate.com', companySize: '50-200', mainOfficeAddress: '123 Market St, San Francisco, CA 94103', contact: { name: 'Alice Johnson', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'AJ' }, order: 0 },
            { id: 'd2', title: 'Mobile App Development', companyName: 'Tech Solutions', value: 45000, pocName: 'Bob Williams', industry: 'Software', city: 'New York', phoneNumber: '234-567-8901', intent: 'Expand mobile presence', website: 'techsolutions.dev', companySize: '201-500', mainOfficeAddress: '456 Tech Ave, New York, NY 10001', contact: { name: 'Bob Williams', avatarUrl: 'https://placehold.co/40x40.png', fallback: 'BW' }, order: 1 },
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


// Firestore data converters
const serializeDates = (data: any): any => {
    if (data === null || typeof data !== 'object') {
        return data;
    }
    if (data instanceof Date) {
        return data; // Firestore handles Date objects automatically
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
    // Check for Firestore Timestamp object structure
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
  setClients: (clients: Client[]) => Promise<void>;
  addClient: (client: Client) => Promise<void>;
  deleteClient: (clientId: string) => Promise<void>;
  salesPipeline: SalesPipelineColumn[];
  setSalesPipeline: (pipeline: SalesPipelineColumn[]) => Promise<void>;
  addDeal: (deal: Deal) => Promise<void>;
  deleteDeal: (dealId: string, columnId: string) => Promise<void>;
  reorderSalesPipeline: (pipeline: SalesPipelineColumn[], source: { droppableId: string, index: number }, destination: { droppableId: string, index: number }, draggableId: string) => Promise<void>;
  projectPipeline: ProjectPipelineColumn[];
  setProjectPipeline: (pipeline: ProjectPipelineColumn[]) => Promise<void>;
  addProject: (project: ProjectTask) => Promise<void>;
  deleteProjectTask: (taskId: string, columnId: string) => Promise<void>;
  reorderProjectPipeline: (pipeline: ProjectPipelineColumn[], source: { droppableId: string, index: number }, destination: { droppableId: string, index: number }, draggableId: string) => Promise<void>;
  tasks: Task[];
  setTasks: (tasks: Task[]) => Promise<void>;
  addTask: (task: Task) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const seedInitialData = async () => {
  const clientsCollection = collection(db, 'clients');
  const clientsSnapshot = await getDocs(clientsCollection);
  if (clientsSnapshot.empty) {
    const batch = writeBatch(db);
    
    initialClients.forEach(client => {
      const docRef = doc(clientsCollection, client.id);
      batch.set(docRef, serializeDates(client));
    });

    const salesPipelineCollection = collection(db, 'salesPipeline');
    for (const column of initialSalesPipeline) {
        const { deals, ...columnData } = column;
        const columnRef = doc(salesPipelineCollection, column.id);
        batch.set(columnRef, columnData); 
        for (const deal of deals) {
            const dealRef = doc(collection(db, 'salesPipeline', column.id, 'deals'), deal.id);
            batch.set(dealRef, serializeDates(deal));
        }
    }

    const projectPipelineCollection = collection(db, 'projectPipeline');
    for (const column of initialProjectPipeline) {
        const { tasks, ...columnData } = column;
        const columnRef = doc(projectPipelineCollection, column.id);
        batch.set(columnRef, columnData);
        for (const task of tasks) {
            const taskRef = doc(collection(db, 'projectPipeline', column.id, 'tasks'), task.id);
            batch.set(taskRef, serializeDates(task));
        }
    }

    const tasksCollection = collection(db, 'tasks');
    initialTasks.forEach(task => {
      const docRef = doc(tasksCollection, task.id);
      batch.set(docRef, serializeDates(task));
    });

    await batch.commit();
  }
};


export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [clients, _setClients] = useState<Client[]>([]);
  const [salesPipeline, _setSalesPipeline] = useState<SalesPipelineColumn[]>(initialSalesPipeline.map(c => ({...c, deals: []})));
  const [projectPipeline, _setProjectPipeline] = useState<ProjectPipelineColumn[]>(initialProjectPipeline.map(c => ({...c, tasks: []})));
  const [tasks, _setTasks] = useState<Task[]>([]);

  useEffect(() => {
    seedInitialData();

    const unsubscribeClients = onSnapshot(collection(db, 'clients'), (snapshot) => {
      const clientsData = snapshot.docs.map(doc => deserializeDates(doc.data()) as Client);
      _setClients(clientsData);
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
        _setSalesPipeline(orderedSalesPipeline);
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
        _setProjectPipeline(orderedProjectPipeline);
    });

    const unsubscribeTasks = onSnapshot(collection(db, 'tasks'), (snapshot) => {
      const tasksData = snapshot.docs.map(doc => deserializeDates(doc.data()) as Task);
      _setTasks(tasksData);
    });

    return () => {
      unsubscribeClients();
      unsubscribeSales();
      unsubscribeProjects();
      unsubscribeTasks();
    };
  }, []);

  const setClients = async (newClients: Client[]) => {
    const batch = writeBatch(db);
    const clientsCollection = collection(db, 'clients');
    const snapshot = await getDocs(clientsCollection);
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    newClients.forEach(client => {
      const docRef = doc(clientsCollection, client.id);
      batch.set(docRef, serializeDates(client));
    });
    await batch.commit();
  };

  const addClient = async (client: Client) => {
    const clientRef = doc(db, 'clients', client.id);
    await setDoc(clientRef, serializeDates(client));
  };
  
  const deleteClient = async (clientId: string) => {
    try {
      await deleteDoc(doc(db, 'clients', clientId));
    } catch (error) {
      console.error("Error deleting client: ", error);
    }
  };

  const setSalesPipeline = async (pipeline: SalesPipelineColumn[]) => {
    const batch = writeBatch(db);
    for (const column of pipeline) {
      const { deals, ...columnData } = column;
      const columnRef = doc(db, 'salesPipeline', column.id);
      batch.set(columnRef, columnData);
      
      const dealsCollectionRef = collection(db, 'salesPipeline', column.id, 'deals');
      const existingDealsSnapshot = await getDocs(dealsCollectionRef);
      existingDealsSnapshot.docs.forEach(dealDoc => batch.delete(dealDoc.ref));
      
      for (const deal of deals) {
        const dealRef = doc(dealsCollectionRef, deal.id);
        batch.set(dealRef, serializeDates(deal));
      }
    }
    await batch.commit();
  };

  const addDeal = async (deal: Deal) => {
    const proposalSentColumn = salesPipeline.find(c => c.id === 'proposal-sent');
    const newOrder = proposalSentColumn ? proposalSentColumn.deals.length : 0;
    const dealWithOrder = { ...deal, order: newOrder };
    const dealRef = doc(db, 'salesPipeline', 'proposal-sent', 'deals', deal.id);
    await setDoc(dealRef, serializeDates(dealWithOrder));
  };

  const deleteDeal = async (dealId: string, columnId: string) => {
    try {
      const dealDocRef = doc(db, 'salesPipeline', columnId, 'deals', dealId);
      await deleteDoc(dealDocRef);
    } catch (error) {
      console.error("Error deleting deal: ", error);
    }
  };
  
  const reorderSalesPipeline = async (
    pipeline: SalesPipelineColumn[], 
    source: { droppableId: string, index: number }, 
    destination: { droppableId: string, index: number }, 
    draggableId: string
  ) => {
      const batch = writeBatch(db);
  
      const sourceColumn = pipeline.find(c => c.id === source.droppableId)!;
      const destColumn = pipeline.find(c => c.id === destination.droppableId)!;
      const movedDeal = sourceColumn.deals.find(d => d.id === draggableId)!;
  
      if (source.droppableId === destination.droppableId) {
          const reorderedDeals = Array.from(sourceColumn.deals);
          const [removed] = reorderedDeals.splice(source.index, 1);
          reorderedDeals.splice(destination.index, 0, removed);
  
          reorderedDeals.forEach((deal, index) => {
              const docRef = doc(db, 'salesPipeline', source.droppableId, 'deals', deal.id);
              batch.update(docRef, { order: index });
          });
      } else {
          const sourceDeals = Array.from(sourceColumn.deals);
          sourceDeals.splice(source.index, 1);
          sourceDeals.forEach((deal, index) => {
              const docRef = doc(db, 'salesPipeline', source.droppableId, 'deals', deal.id);
              batch.update(docRef, { order: index });
          });
          
          const destDeals = Array.from(destColumn.deals);
          destDeals.splice(destination.index, 0, movedDeal);
          destDeals.forEach((deal, index) => {
              if (deal.id === draggableId) {
                  const newDocRef = doc(db, 'salesPipeline', destination.droppableId, 'deals', deal.id);
                  const oldDocRef = doc(db, 'salesPipeline', source.droppableId, 'deals', deal.id);
                  batch.delete(oldDocRef);
                  batch.set(newDocRef, { ...deal, order: index });
              } else {
                  const docRef = doc(db, 'salesPipeline', destination.droppableId, 'deals', deal.id);
                  batch.update(docRef, { order: index });
              }
          });
      }
  
      await batch.commit();
  };
  
  const setProjectPipeline = async (pipeline: ProjectPipelineColumn[]) => {
    const batch = writeBatch(db);
    for (const column of pipeline) {
      const { tasks, ...columnData } = column;
      const columnRef = doc(db, 'projectPipeline', column.id);
      batch.set(columnRef, columnData);
      
      const tasksCollectionRef = collection(db, 'projectPipeline', column.id, 'tasks');
      const existingTasksSnapshot = await getDocs(tasksCollectionRef);
      existingTasksSnapshot.docs.forEach(taskDoc => batch.delete(taskDoc.ref));
      
      for (const task of tasks) {
        const taskRef = doc(tasksCollectionRef, task.id);
        batch.set(taskRef, serializeDates(task));
      }
    }
    await batch.commit();
  };

  const addProject = async (project: ProjectTask) => {
    const scopingColumn = projectPipeline.find(c => c.id === 'scoping');
    const newOrder = scopingColumn ? scopingColumn.tasks.length : 0;
    const projectWithOrder = { ...project, order: newOrder };
    const projectRef = doc(db, 'projectPipeline', 'scoping', 'tasks', project.id);
    await setDoc(projectRef, serializeDates(projectWithOrder));
  };

  const deleteProjectTask = async (taskId: string, columnId: string) => {
    try {
        const taskDocRef = doc(db, 'projectPipeline', columnId, 'tasks', taskId);
        await deleteDoc(taskDocRef);
    } catch (error) {
        console.error("Error deleting project task: ", error);
    }
  };
  
  const reorderProjectPipeline = async (
    pipeline: ProjectPipelineColumn[], 
    source: { droppableId: string, index: number }, 
    destination: { droppableId: string, index: number }, 
    draggableId: string
  ) => {
      const batch = writeBatch(db);
  
      const sourceColumn = pipeline.find(c => c.id === source.droppableId)!;
      const destColumn = pipeline.find(c => c.id === destination.droppableId)!;
      const movedTask = sourceColumn.tasks.find(t => t.id === draggableId)!;
  
      if (source.droppableId === destination.droppableId) {
          const reorderedTasks = Array.from(sourceColumn.tasks);
          const [removed] = reorderedTasks.splice(source.index, 1);
          reorderedTasks.splice(destination.index, 0, removed);
  
          reorderedTasks.forEach((task, index) => {
              const docRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
              batch.update(docRef, { order: index });
          });
      } else {
          const sourceTasks = Array.from(sourceColumn.tasks);
          sourceTasks.splice(source.index, 1);
          sourceTasks.forEach((task, index) => {
              const docRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
              batch.update(docRef, { order: index });
          });
          
          const destTasks = Array.from(destColumn.tasks);
          destTasks.splice(destination.index, 0, movedTask);
          destTasks.forEach((task, index) => {
              if (task.id === draggableId) {
                  const newDocRef = doc(db, 'projectPipeline', destination.droppableId, 'tasks', task.id);
                  const oldDocRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
                  batch.delete(oldDocRef);
                  batch.set(newDocRef, { ...task, order: index });
              } else {
                  const docRef = doc(db, 'projectPipeline', destination.droppableId, 'tasks', task.id);
                  batch.update(docRef, { order: index });
              }
          });
      }
  
      await batch.commit();
  };

  const setTasks = async (newTasks: Task[]) => {
    const batch = writeBatch(db);
    const tasksCollection = collection(db, 'tasks');
    const snapshot = await getDocs(tasksCollection);
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    newTasks.forEach(task => {
      const docRef = doc(tasksCollection, task.id);
      batch.set(docRef, serializeDates(task));
    });
    await batch.commit();
  };

  const addTask = async (task: Task) => {
    const taskRef = doc(db, 'tasks', task.id);
    await setDoc(taskRef, serializeDates(task));
  };

  const deleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      console.error("Error deleting task: ", error);
    }
  };

  return (
    <AppContext.Provider value={{
      clients, setClients, addClient, deleteClient,
      salesPipeline, setSalesPipeline, addDeal, deleteDeal, reorderSalesPipeline,
      projectPipeline, setProjectPipeline, addProject, deleteProjectTask, reorderProjectPipeline,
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

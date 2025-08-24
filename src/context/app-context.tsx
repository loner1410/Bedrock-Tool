
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, writeBatch, getDocs, setDoc, deleteDoc, updateDoc, query, orderBy, runTransaction, getDoc, where, collectionGroup, addDoc, DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { Client, Deal, ProjectTask, SalesPipelineColumn, ProjectPipelineColumn, Task, Priority, Status } from '@/lib/types';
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

const mapDocToDeal = (d: QueryDocumentSnapshot<DocumentData>): Deal => {
    const data = deserializeDates(d.data());
    return { id: d.id, ...data } as Deal;
};

const mapDocToTask = (d: QueryDocumentSnapshot<DocumentData>): ProjectTask => {
    const data = deserializeDates(d.data());
    return { id: d.id, ...data } as ProjectTask;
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
  updateClient: (clientId: string, currentClientData: Client, updatedData: Omit<Client, 'id'>) => Promise<void>;
  deleteClient: (clientId: string) => Promise<void>;
  salesPipeline: SalesPipelineColumn[];
  addDeal: (deal: Omit<Deal, 'id' | 'order'>) => Promise<void>;
  updateDeal: (dealId: string, columnId: string, updatedData: Partial<Deal>) => Promise<void>;
  deleteDeal: (dealId: string, columnId: string) => Promise<void>;
  reorderSalesPipeline: (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => Promise<void>;
  handleDealWon: (deal: Deal, sourceColumnId: string) => Promise<void>;
  projectPipeline: ProjectPipelineColumn[];
  addProject: (project: Omit<ProjectTask, 'id' | 'order' | 'clientId'>) => Promise<void>;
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
            batch.set(docRef, { ...client, id: slug });
        });

        const salesPipelineCollection = collection(db, 'salesPipeline');
        initialSalesPipelineSeed.forEach(column => {
            const columnRef = doc(salesPipelineCollection, column.id);
            batch.set(columnRef, column);
        });

        initialDealsSeed.forEach((deal, index) => {
            const dealRef = doc(collection(db, 'salesPipeline', 'proposal-sent', 'deals'));
            batch.set(dealRef, { ...deal, order: index });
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
            batch.set(docRef, { ...task, id: taskId });
        });
        
        batch.set(configDocRef, { isSeeded: true, seededAt: new Date() });

        await batch.commit();
        console.log("Seeding complete.");
    }
};

let isSeeding = false;
let isMigrating = false;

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
  
    const migrateData = async () => {
      if (isMigrating) return;
      isMigrating = true;
      console.log("Checking for data migration needs...");
      const migrationDocRef = doc(db, '_internal', 'migration_v1');
      const migrationDoc = await getDoc(migrationDocRef);
  
      if (!migrationDoc.exists()) {
        console.log("Running one-time data migration to add clientId to tasks...");
        try {
          const batch = writeBatch(db);
          const allClientsSnapshot = await getDocs(collection(db, 'clients'));
          const clientsMap = new Map(allClientsSnapshot.docs.map(d => [d.data().companyName, d.id]));
  
          const tasksSnapshot = await getDocs(collectionGroup(db, 'tasks'));
          tasksSnapshot.forEach(taskDoc => {
            const taskData = taskDoc.data() as ProjectTask;
            if (!taskData.clientId) {
              const companyNameMatch = taskData.title.match(/New Project for (.*)/);
              if (companyNameMatch && companyNameMatch[1]) {
                const companyName = companyNameMatch[1];
                const clientId = clientsMap.get(companyName);
                if (clientId) {
                  batch.update(taskDoc.ref, { clientId: clientId });
                }
              }
            }
          });
          batch.set(migrationDocRef, { migratedAt: new Date() });
          await batch.commit();
          console.log("Data migration completed successfully.");
        } catch (error) {
          console.error("Data migration failed:", error);
        }
      } else {
        console.log("Data migration already completed.");
      }
      isMigrating = false;
    };
    migrateData();

    const unsubscribeClients = onSnapshot(collection(db, 'clients'), (snapshot) => {
      const clientsData = snapshot.docs.map(doc => ({ id: doc.id, ...deserializeDates(doc.data()) } as Client));
      setClients(clientsData);
    });

    const salesPipelineOrder = initialSalesPipelineSeed.map(c => c.id);
    const unsubscribeSales = onSnapshot(collection(db, 'salesPipeline'), async (snapshot) => {
        const pipelineDataPromises = snapshot.docs.map(async (columnDoc) => {
            const columnData = deserializeDates(columnDoc.data()) as Omit<SalesPipelineColumn, 'deals'>;
            const dealsQuery = query(collection(db, 'salesPipeline', columnDoc.id, 'deals'), orderBy("order", "asc"));
            const dealsSnapshot = await getDocs(dealsQuery);
            const deals = dealsSnapshot.docs.map(mapDocToDeal);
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
            const tasks = tasksSnapshot.docs.map(mapDocToTask);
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
      const tasksData = snapshot.docs.map(doc => ({ id: doc.id, ...deserializeDates(doc.data()) } as Task));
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
    const newId = createClientSlug(clientData.companyName);
    const client: Omit<Client, 'id'> = { ...clientData };
    try {
      const clientRef = doc(db, 'clients', newId);
      await setDoc(clientRef, client);
    } catch (error) {
        console.error("Error adding client: ", error);
        toast({ title: 'Error', description: 'Failed to add client.', variant: 'destructive' });
    }
  };

  const updateClient = async (clientId: string, currentClientData: Client, updatedData: Omit<Client, 'id'>) => {
    try {
        const batch = writeBatch(db);
        const clientRef = doc(db, 'clients', clientId);
        batch.update(clientRef, updatedData as { [x: string]: any });

        if (currentClientData.companyName !== updatedData.companyName) {
            for (const column of initialSalesPipelineSeed) {
                const dealsQuery = query(collection(db, 'salesPipeline', column.id, 'deals'), where("companyName", "==", currentClientData.companyName));
                const dealsSnapshot = await getDocs(dealsQuery);
                dealsSnapshot.forEach(dealDoc => {
                    batch.update(dealDoc.ref, { companyName: updatedData.companyName });
                });
            }
        }
        
        for (const column of initialProjectPipelineSeed) {
            const tasksQuery = query(collection(db, 'projectPipeline', column.id, 'tasks'), where("clientId", "==", clientId));
            const tasksSnapshot = await getDocs(tasksQuery);
            tasksSnapshot.forEach(taskDoc => {
                batch.update(taskDoc.ref, { title: `New Project for ${updatedData.companyName}` });
            });
        }
        
        await batch.commit();

    } catch (error) {
        console.error("Error updating client and related documents: ", error);
        toast({ title: 'Error', description: 'Failed to update client.', variant: 'destructive' });
    }
  };

  const deleteClient = async (clientId: string) => {
    try {
        await deleteDoc(doc(db, 'clients', clientId));
    } catch (error) {
        console.error("Error deleting client: ", error);
        toast({ title: 'Error', description: 'Failed to delete client.', variant: 'destructive' });
    }
  };

  const addDeal = async (dealData: Omit<Deal, 'id' | 'order'>) => {
    const clientSlug = createClientSlug(dealData.companyName);
    
    try {
        await runTransaction(db, async (transaction) => {
            const targetColumnQuery = query(collection(db, 'salesPipeline', 'proposal-sent', 'deals'));
            const targetColumnSnapshot = await getDocs(targetColumnQuery);
            const newOrder = targetColumnSnapshot.size;
    
            const dealRef = doc(collection(db, 'salesPipeline', 'proposal-sent', 'deals'));
            const deal: Omit<Deal, 'id'> = { ...dealData, order: newOrder };
            transaction.set(dealRef, deal);
    
            const clientRef = doc(db, 'clients', clientSlug);
            const clientDoc = await transaction.get(clientRef);
            if (!clientDoc.exists()) {
                const newClientData: Omit<Client, 'id'> = {
                    companyName: dealData.companyName,
                    industry: dealData.industry,
                    city: dealData.city,
                    website: dealData.website,
                    companySize: dealData.companySize,
                    mainOfficeAddress: dealData.mainOfficeAddress,
                };
                transaction.set(clientRef, newClientData);
            }
        });
    } catch (error) {
        console.error("Error adding deal and client: ", error);
        toast({ title: 'Error', description: 'Failed to add deal.', variant: 'destructive' });
    }
  };

  const updateDeal = async (dealId: string, columnId: string, updatedData: Partial<Deal>) => {
    try {
        const dealRef = doc(db, 'salesPipeline', columnId, 'deals', dealId);
        await updateDoc(dealRef, updatedData);
    } catch (error) {
        console.error("Error updating deal: ", error);
        toast({ title: 'Error', description: 'Failed to update deal.', variant: 'destructive' });
    }
  };

  const deleteDeal = async (dealId: string, columnId: string) => {
    try {
      await deleteDoc(doc(db, 'salesPipeline', columnId, 'deals', dealId));
    } catch (error) {
      console.error("Error deleting deal: ", error);
      toast({ title: 'Error', description: 'Failed to delete deal.', variant: 'destructive' });
    }
  };
  
  const clamp = (i: number, len: number) => Math.max(0, Math.min(i, len));

  const reorderSalesPipeline = async (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => {
    if (!destination) return;
    const srcPath = `salesPipeline/${String(source.droppableId)}/deals`;
    const destPath = `salesPipeline/${String(destination.droppableId)}/deals`;

    try {
        // 1. Read lists outside transaction
        const srcColQuery = query(collection(db, srcPath), orderBy("order"));
        const destColQuery = query(collection(db, destPath), orderBy("order"));

        const [srcSnap, destSnap] = await Promise.all([
            getDocs(srcColQuery),
            source.droppableId === destination.droppableId ? null : getDocs(destColQuery),
        ]);

        const mapDoc = (d: QueryDocumentSnapshot) => ({ id: d.id, ...(deserializeDates(d.data()) as any) } as Deal);
        let srcDeals = srcSnap.docs.map(mapDoc);
        let destDeals = source.droppableId === destination.droppableId ? srcDeals : (destSnap ? destSnap.docs.map(mapDoc) : []);

        // 2. Manipulate arrays in memory using draggableId
        let fromIdx = srcDeals.findIndex(d => String(d.id) === String(draggableId));

        // Fallback for race condition / duplicate events
        if (fromIdx < 0) {
            const inDest = destDeals.findIndex(d => String(d.id) === String(draggableId));
            if (inDest >= 0) {
                const [moved] = destDeals.splice(inDest, 1);
                const insertAt = clamp(destination.index, destDeals.length);
                destDeals.splice(insertAt, 0, moved);
                const batch = writeBatch(db);
                destDeals.forEach((d, i) =>
                    batch.update(doc(db, destPath, String(d.id)), { order: i })
                );
                await batch.commit();
                return;
            }
            console.warn(`Deal ${draggableId} not found in source or destination`);
            return;
        }

        const [moved] = srcDeals.splice(fromIdx, 1);
        const insertAt = clamp(destination.index, destDeals.length);
        destDeals.splice(insertAt, 0, moved);
        
        // 3. Write changes in a batch
        const batch = writeBatch(db);

        if (source.droppableId === destination.droppableId) {
            destDeals.forEach((deal, index) => {
                const dealRef = doc(db, destPath, String(deal.id));
                batch.update(dealRef, { order: index });
            });
        } else {
            const oldRef = doc(db, srcPath, String(moved.id));
            batch.delete(oldRef);

            srcDeals.forEach((deal, index) => {
                const dealRef = doc(db, srcPath, String(deal.id));
                batch.update(dealRef, { order: index });
            });
            
            destDeals.forEach((deal, index) => {
                const dealRef = doc(db, destPath, String(deal.id));
                batch.set(dealRef, { ...deal, order: index });
            });
        }

        await batch.commit();
    } catch (error) {
      console.error("Firestore reorder failed: ", error);
      toast({ title: 'Error', description: 'Failed to reorder deals.', variant: 'destructive' });
    }
};

const handleDealWon = async (deal: Deal, sourceColumnId: string) => {
    const clientSlug = createClientSlug(deal.companyName);
    
    try {
        // Read outside transaction
        const closedWonQuery = query(collection(db, 'salesPipeline', 'closed-won', 'deals'));
        const closedWonSnapshot = await getDocs(closedWonQuery);
        const newOrderInWon = closedWonSnapshot.size;

        const scopingTasksQuery = query(collection(db, 'projectPipeline', 'scoping', 'tasks'));
        const scopingTasksSnapshot = await getDocs(scopingTasksQuery);
        const newOrderInScoping = scopingTasksSnapshot.size;

        await runTransaction(db, async (transaction) => {
            const clientRef = doc(db, 'clients', clientSlug);
            const sourceDealRef = doc(db, 'salesPipeline', sourceColumnId, 'deals', deal.id);
            const destDealRef = doc(db, 'salesPipeline', 'closed-won', 'deals', deal.id);
            const projectRef = doc(collection(db, 'projectPipeline', 'scoping', 'tasks'));

            const dealDocSnapshot = await transaction.get(sourceDealRef);
            if (!dealDocSnapshot.exists()) {
                throw new Error("Deal does not exist!");
            }
            const dealDataToMove = dealDocSnapshot.data() as Omit<Deal, 'id'>;

            let clientCreated = false;
            const clientDoc = await transaction.get(clientRef);
            if (!clientDoc.exists()) {
                const newClientData: Omit<Client, 'id'> = {
                    companyName: deal.companyName, industry: deal.industry,
                    city: deal.city, website: deal.website, companySize: deal.companySize,
                    mainOfficeAddress: deal.mainOfficeAddress,
                };
                transaction.set(clientRef, newClientData);
                clientCreated = true;
            }
            
            transaction.set(destDealRef, {...dealDataToMove, id: deal.id, order: newOrderInWon});
            transaction.delete(sourceDealRef);
            
            const taskData: Omit<ProjectTask, 'id' | 'order' | 'clientId'> = {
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
            const newProjectTaskData = { ...taskData, clientId: clientSlug, order: newOrderInScoping };
            transaction.set(projectRef, newProjectTaskData);
            
            return clientCreated;
        }).then((clientCreated) => {
            toast({
                title: "Deal Won!",
                description: `Client "${deal.companyName}" ${clientCreated ? 'added and a new project created.' : 'found and a new project created.'}`,
            });
        });
    } catch (error) {
        console.error("Failed to handle won deal:", error);
        toast({ title: 'Error', description: 'Failed to process won deal.', variant: 'destructive' });
    }
};
  
  const addProject = async (projectData: Omit<ProjectTask, 'id' | 'order' | 'clientId'>) => {
    try {
      const companyName = projectData.title.replace('New Project for ', '').trim();
      const clientId = createClientSlug(companyName);

      const targetColumn = projectPipeline.find((c) => c.id === 'scoping');
      const newOrder = targetColumn ? targetColumn.tasks.length : 0;
      
      const projectRef = doc(collection(db, 'projectPipeline', 'scoping', 'tasks'));
      const project: Omit<ProjectTask, 'id'> = { ...projectData, clientId, order: newOrder };
      
      await setDoc(projectRef, project);
    } catch (error) {
        console.error("Error adding project: ", error);
        toast({ title: 'Error', description: 'Failed to add project.', variant: 'destructive' });
    }
  };

  const updateProjectTask = async (taskId: string, columnId: string, updatedData: Partial<ProjectTask>) => {
    try {
        const taskRef = doc(db, 'projectPipeline', columnId, 'tasks', taskId);
        await updateDoc(taskRef, updatedData);
    } catch (error) {
        console.error("Error updating project task: ", error);
        toast({ title: 'Error', description: 'Failed to update task.', variant: 'destructive' });
    }
  };

  const deleteProjectTask = async (taskId: string, columnId: string) => {
    try {
        await deleteDoc(doc(db, 'projectPipeline', columnId, 'tasks', taskId));
    } catch (error) {
        console.error("Error deleting project task: ", error);
        toast({ title: 'Error', description: 'Failed to delete task.', variant: 'destructive' });
    }
  };
  
  const reorderProjectPipeline = async (source: DropResult['source'], destination: DropResult['destination'], draggableId: string) => {
    if (!destination) return;
    try {
        await runTransaction(db, async (transaction) => {
            const sourceTaskRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', draggableId);
            const sourceTaskDoc = await transaction.get(sourceTaskRef);
            if (!sourceTaskDoc.exists()) throw new Error("Task not found in source column.");
            const movedTask = { id: sourceTaskDoc.id, ...sourceTaskDoc.data() } as ProjectTask;
            
            if (source.droppableId === destination.droppableId) {
                const columnRef = collection(db, 'projectPipeline', source.droppableId, 'tasks');
                const q = query(columnRef, orderBy('order'));
                const snapshot = await getDocs(q);
                const tasks = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as ProjectTask));
                
                const movedItemIndex = tasks.findIndex(d => d.id === draggableId);
                if (movedItemIndex < 0) return;
      
                const [movedItem] = tasks.splice(movedItemIndex, 1);
                tasks.splice(destination.index, 0, movedItem);
                
                tasks.forEach((task, index) => {
                  const taskRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
                  transaction.update(taskRef, { order: index });
                });
            } else {
                const destColRef = collection(db, 'projectPipeline', destination.droppableId, 'tasks');
                const destQuery = query(destColRef, orderBy('order'));
                const destSnapshot = await getDocs(destQuery);
                const destTasks = destSnapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as ProjectTask));
        
                const sourceColRef = collection(db, 'projectPipeline', source.droppableId, 'tasks');
                const sourceQuery = query(sourceColRef, orderBy('order'));
                const sourceSnapshot = await getDocs(sourceQuery);
                const sourceTasks = sourceSnapshot.docs.map(t => ({id: t.id, ...t.data()} as ProjectTask));
    
                transaction.delete(sourceTaskRef);
                
                const newDestTasks = [...destTasks];
                newDestTasks.splice(destination.index, 0, movedTask);
                newDestTasks.forEach((task, index) => {
                    const taskRef = doc(db, 'projectPipeline', destination.droppableId, 'tasks', task.id);
                    transaction.set(taskRef, { ...task, order: index });
                });
        
                const newSourceTasks = sourceTasks.filter(t => t.id !== draggableId);
                newSourceTasks.forEach((task, index) => {
                  const taskRef = doc(db, 'projectPipeline', source.droppableId, 'tasks', task.id);
                  transaction.update(taskRef, { order: index });
                });
            }
        });
    } catch (error) {
        console.error("Firestore reorder failed: ", error);
        toast({ title: 'Error', description: 'Failed to reorder tasks.', variant: 'destructive' });
    }
  };

  const addTask = async (taskData: Omit<Task, 'id'>) => {
    try {
        const taskRef = doc(collection(db, 'tasks'));
        const task: Omit<Task, 'id'> = { ...taskData };
        await setDoc(taskRef, task);
    } catch (error) {
        console.error("Error adding task: ", error);
        toast({ title: 'Error', description: 'Failed to add task.', variant: 'destructive' });
    }
  };

  const updateTask = async (taskId: string, updatedData: Partial<Task>) => {
    try {
        const taskRef = doc(db, 'tasks', taskId);
        await updateDoc(taskRef, updatedData);
    } catch (error) {
        console.error("Error updating task: ", error);
        toast({ title: 'Error', description: 'Failed to update task.', variant: 'destructive' });
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      console.error("Error deleting task: ", error);
      toast({ title: 'Error', description: 'Failed to delete task.', variant: 'destructive' });
    }
  };

  return (
    <AppContext.Provider value={{
      clients, addClient, updateClient, deleteClient,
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

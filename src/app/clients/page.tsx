
'use client';

import { MoreHorizontal, PlusCircle, Building, Globe, MapPin, Users as UsersIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/page-header';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/context/app-context';
import { Client, Deal } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


const clientSchema = z.object({
  companyName: z.string().min(2, { message: 'Company name must be at least 2 characters.' }),
  industry: z.string().min(2, { message: 'Industry must be at least 2 characters.' }),
  city: z.string().min(2, { message: 'City must be at least 2 characters.' }),
  website: z.string().url({ message: 'Please enter a valid URL.' }),
  companySize: z.string().nonempty({ message: 'Please select a company size.' }),
  mainOfficeAddress: z.string().min(10, { message: 'Address must be at least 10 characters.' }),
});

const newDealSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters." }),
  value: z.coerce.number().positive({ message: "Value must be a positive number." }),
  pocName: z.string().min(2, { message: "Contact name must be at least 2 characters." }),
  phoneNumber: z.string().min(10, { message: "Please enter a valid phone number." }),
  intent: z.string().optional(),
});


function AddClientDialog({ onClientAdd }: { onClientAdd: (client: Omit<Client, 'id'>) => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof clientSchema>>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      companyName: '',
      industry: '',
      city: '',
      website: '',
      companySize: '',
      mainOfficeAddress: '',
    },
  });

  function onSubmit(values: z.infer<typeof clientSchema>) {
    onClientAdd(values);
    setOpen(false);
    form.reset();
    toast({
      title: 'Client Added',
      description: `${values.companyName} has been added to your CRM.`,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle />
          <span>Add Client</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add New Client</DialogTitle>
          <DialogDescription>Enter the details for the new client company.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Innovate Inc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Technology" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., San Francisco" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., https://innovate.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="companySize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Size</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a size range" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="1-9">1-9 employees</SelectItem>
                      <SelectItem value="10-49">10-49 employees</SelectItem>
                      <SelectItem value="50-200">50-200 employees</SelectItem>
                      <SelectItem value="201-500">201-500 employees</SelectItem>
                      <SelectItem value="501+">501+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mainOfficeAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Main Office Address</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., 123 Market St, San Francisco, CA 94103" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Add Client</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function EditClientDialog({ client, onClientUpdate, children }: { client: Client; onClientUpdate: (clientId: string, currentClientData: Client, data: Omit<Client, 'id'>) => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof clientSchema>>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      companyName: client.companyName,
      industry: client.industry,
      city: client.city,
      website: client.website,
      companySize: client.companySize,
      mainOfficeAddress: client.mainOfficeAddress,
    },
  });

  function onSubmit(values: z.infer<typeof clientSchema>) {
    onClientUpdate(client.id, client, values);
    setOpen(false);
    toast({
      title: 'Client Updated',
      description: `${values.companyName} has been updated.`,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Edit Client</DialogTitle>
          <DialogDescription>Update the details for {client.companyName}.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Innovate Inc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Technology" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., San Francisco" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., https://innovate.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="companySize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Size</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a size range" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="1-9">1-9 employees</SelectItem>
                      <SelectItem value="10-49">10-49 employees</SelectItem>
                      <SelectItem value="50-200">50-200 employees</SelectItem>
                      <SelectItem value="201-500">201-500 employees</SelectItem>
                      <SelectItem value="501+">501+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mainOfficeAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Main Office Address</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., 123 Market St, San Francisco, CA 94103" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function CreateDealFromClientDialog({ client, onDealAdd, children }: { client: Client; onDealAdd: (deal: Omit<Deal, 'id' | 'order'>) => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const form = useForm<z.infer<typeof newDealSchema>>({
    resolver: zodResolver(newDealSchema),
    defaultValues: {
      title: "",
      value: 0,
      pocName: "",
      phoneNumber: "",
      intent: "",
    },
  });

  function onSubmit(values: z.infer<typeof newDealSchema>) {
    const newDealData: Omit<Deal, 'id' | 'order'> = {
      companyName: client.companyName,
      industry: client.industry,
      city: client.city,
      website: client.website,
      companySize: client.companySize,
      mainOfficeAddress: client.mainOfficeAddress,
      ...values,
      contact: {
        name: values.pocName,
        avatarUrl: 'https://placehold.co/40x40.png',
        fallback: values.pocName.substring(0, 2).toUpperCase(),
      },
    };
    onDealAdd(newDealData);
    setOpen(false);
    form.reset();
    toast({
      title: "New Deal Created",
      description: `A new deal for ${client.companyName} has been added to the sales pipeline.`,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create New Deal for {client.companyName}</DialogTitle>
          <DialogDescription>Enter the details for the new sales opportunity.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deal Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Q4 Marketing Campaign" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Value ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 50000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pocName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>POC Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 555-123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="intent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Intent</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Describe the new opportunity..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Create Deal</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


export default function ClientsPage() {
  const { clients, addClient, deleteClient, addDeal, projectPipeline, salesPipeline, updateClient } = useAppContext();
  const { toast } = useToast();

  const handleClientAdd = (clientData: Omit<Client, 'id'>) => {
    addClient(clientData);
  };

  const handleClientUpdate = (clientId: string, currentClientData: Client, clientData: Omit<Client, 'id'>) => {
    updateClient(clientId, currentClientData, clientData);
  };

  const handleClientDelete = (clientId: string) => {
    deleteClient(clientId);
    toast({
      title: 'Client Deleted',
      description: 'The client has been removed from your CRM.',
    });
  };

  const handleDealAdd = (dealData: Omit<Deal, 'id' | 'order'>) => {
    addDeal(dealData);
  }

  const handleViewContacts = () => {
    toast({
      title: 'Feature Coming Soon',
      description: 'Viewing contacts and interaction history will be implemented in a future update.',
    });
  };

  const clientsWithStages = clients.map(client => {
    let projectStage: string | undefined = undefined;
    let salesStage: string | undefined = undefined;
    
    for (const column of projectPipeline) {
        if (column.id !== 'completed') {
            const task = column.tasks.find(t => t.title.includes(client.companyName));
            if (task) {
                projectStage = column.title;
                break;
            }
        }
    }

    for (const column of salesPipeline) {
        const deal = column.deals.find(d => d.companyName === client.companyName);
        if (deal) {
            salesStage = column.title;
            break;
        }
    }

    return { ...client, projectStage, salesStage };
  });

  return (
    <>
      <PageHeader title="Clients">
        <AddClientDialog onClientAdd={handleClientAdd} />
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {clientsWithStages.map((client) => (
          <Card key={client.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl">{client.companyName}</CardTitle>
                  <CardDescription>{client.industry}</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="w-8 h-8">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <CreateDealFromClientDialog client={client} onDealAdd={handleDealAdd}>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        Create New Deal
                      </DropdownMenuItem>
                    </CreateDealFromClientDialog>
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <EditClientDialog client={client} onClientUpdate={handleClientUpdate}>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        Edit
                      </DropdownMenuItem>
                    </EditClientDialog>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem
                          className="text-destructive"
                          onSelect={(e) => e.preventDefault()}
                        >
                          Delete
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the client "{client.companyName}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleClientDelete(client.id)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {client.salesStage && (
                    <Badge variant="outline">Sales: {client.salesStage}</Badge>
                )}
                {client.projectStage && (
                    <Badge variant="secondary">Project: {client.projectStage}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-grow space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Globe className="w-4 h-4" />
                <a href={!client.website.startsWith('http') ? `https://${client.website}` : client.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {client.website}
                </a>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{client.city}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <UsersIcon className="w-4 h-4" />
                <span>{client.companySize} employees</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={handleViewContacts}>
                View Contacts & History
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  );
}

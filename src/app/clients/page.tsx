
'use client';

import { MoreHorizontal, PlusCircle, Building, Globe, MapPin, Users as UsersIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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

type Client = {
  id: string;
  companyName: string;
  industry: string;
  city: string;
  website: string;
  companySize: string;
  mainOfficeAddress: string;
};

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
  {
    id: 'CLI-003',
    companyName: 'Data Systems',
    industry: 'Data Analytics',
    city: 'Austin',
    website: 'datasys.io',
    companySize: '10-49',
    mainOfficeAddress: '789 Data Dr, Austin, TX 78701',
  },
  {
    id: 'CLI-004',
    companyName: 'Growth Co.',
    industry: 'Marketing',
    city: 'Chicago',
    website: 'growth.co',
    companySize: '1-9',
    mainOfficeAddress: '101 Growth Blvd, Chicago, IL 60601',
  },
];

const clientSchema = z.object({
  companyName: z.string().min(2, { message: 'Company name must be at least 2 characters.' }),
  industry: z.string().min(2, { message: 'Industry must be at least 2 characters.' }),
  city: z.string().min(2, { message: 'City must be at least 2 characters.' }),
  website: z.string().url({ message: 'Please enter a valid URL.' }),
  companySize: z.string().nonempty({ message: 'Please select a company size.' }),
  mainOfficeAddress: z.string().min(10, { message: 'Address must be at least 10 characters.' }),
});

function AddClientDialog({ onClientAdd }: { onClientAdd: (client: Client) => void }) {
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
    const newClient: Client = {
      id: `CLI-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      ...values,
    };
    onClientAdd(newClient);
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

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const { toast } = useToast();

  const handleClientAdd = (client: Client) => {
    setClients((prevClients) => [client, ...prevClients]);
  };

  const handleViewContacts = () => {
    toast({
      title: 'Feature Coming Soon',
      description: 'Viewing contacts and interaction history will be implemented in a future update.',
    });
  };

  return (
    <>
      <PageHeader title="Clients">
        <AddClientDialog onClientAdd={handleClientAdd} />
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {clients.map((client) => (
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
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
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

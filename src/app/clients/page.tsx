import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';

const clients = [
  {
    id: 'CLI-001',
    companyName: 'Innovate Inc.',
    contact: {
      name: 'Alice Johnson',
      email: 'alice.j@innovate.com',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'AJ',
    },
    status: 'Active',
  },
  {
    id: 'CLI-002',
    companyName: 'Tech Solutions',
    contact: {
      name: 'Bob Williams',
      email: 'bob.w@techsolutions.dev',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'BW',
    },
    status: 'Active',
  },
  {
    id: 'CLI-003',
    companyName: 'Data Systems',
    contact: {
      name: 'Charlie Brown',
      email: 'charlie@datasys.io',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'CB',
    },
    status: 'Onboarding',
  },
  {
    id: 'CLI-004',
    companyName: 'Growth Co.',
    contact: {
      name: 'Diana Prince',
      email: 'diana.p@growth.co',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'DP',
    },
    status: 'Churned',
  },
  {
    id: 'CLI-005',
    companyName: 'Global Mart',
    contact: {
      name: 'Eve Adams',
      email: 'eve@globalmart.com',
      avatarUrl: 'https://placehold.co/40x40.png',
      fallback: 'EA',
    },
    status: 'Active',
  },
];

export default function ClientsPage() {
  return (
    <>
      <PageHeader title="Clients">
        <Button>
          <PlusCircle />
          <span>Add Client</span>
        </Button>
      </PageHeader>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Contact Person</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.companyName}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={client.contact.avatarUrl} alt={client.contact.name} data-ai-hint="person" />
                        <AvatarFallback>{client.contact.fallback}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{client.contact.name}</p>
                        <p className="text-sm text-muted-foreground">{client.contact.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        client.status === 'Active'
                          ? 'default'
                          : client.status === 'Onboarding'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className={client.status === 'Active' ? 'bg-green-500/20 text-green-700 hover:bg-green-500/30' : 
                                  client.status === 'Onboarding' ? 'bg-blue-500/20 text-blue-700 hover:bg-blue-500/30' : 
                                  'bg-red-500/20 text-red-700 hover:bg-red-500/30'
                      }
                    >
                      {client.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

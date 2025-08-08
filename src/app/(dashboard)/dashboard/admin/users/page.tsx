
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Users, PlusCircle } from 'lucide-react';
import type { User } from '@/models/User';
import { Button } from '@/components/ui/button';
import { AddUserDialog } from '@/components/add-user-dialog';

type UserWithExtras = User & { _id: string; createdAt: string };

export default function UserManagementPage() {
  const [users, setUsers] = React.useState<UserWithExtras[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState('all');
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = React.useState(false);

  React.useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const url = filter === 'all' ? '/api/users' : `/api/users?role=${filter}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch users');
        }
        const data = await response.json();
        setUsers(data.users);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [filter]);

  const handleUserAdded = (newUser: UserWithExtras) => {
    setUsers(prevUsers => [newUser, ...prevUsers]);
    // Optionally, switch filter to see the new user
    if (filter !== 'all' && filter !== newUser.role) {
        setFilter(newUser.role);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    return names.map(n => n[0]).join('').toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };
  
  const getRoleBadgeVariant = (role: 'admin' | 'author' | 'user') => {
    switch (role) {
      case 'admin':
        return 'default';
      case 'author':
        return 'secondary';
      case 'user':
        return 'outline';
      default:
        return 'outline';
    }
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      );
    }

    if (error) {
      return <div className="text-destructive text-center h-96">{error}</div>;
    }

    if (users.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-96">
          <Users className="h-16 w-16 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No Users Found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            There are no users with the selected role.
          </p>
        </div>
      );
    }

    return (
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>ID Number</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id} className="animate-fade-in">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={`https://avatar.vercel.sh/${user.idNumber}.png`} alt={user.fullName} />
                        <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.fullName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.idNumber}</TableCell>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(user.role)} className="capitalize">{user.role}</Badge>
                  </TableCell>
                  <TableCell>{formatDate(user.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
                 <h1 className="text-3xl font-bold">User Management</h1>
                 <p className="text-muted-foreground mt-1">View and manage all users in the system.</p>
            </div>
            <Button onClick={() => setIsAddUserDialogOpen(true)}>
                <PlusCircle className="mr-2" />
                Add New User
            </Button>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="all">All Users</TabsTrigger>
            <TabsTrigger value="admin">Admins</TabsTrigger>
            <TabsTrigger value="author">Authors</TabsTrigger>
            <TabsTrigger value="user">Users</TabsTrigger>
          </TabsList>
          <TabsContent value={filter} className="mt-4">
              {renderContent()}
          </TabsContent>
        </Tabs>
      </div>
      <AddUserDialog
        isOpen={isAddUserDialogOpen}
        onOpenChange={setIsAddUserDialogOpen}
        onUserAdded={handleUserAdded}
      />
    </>
  );
}

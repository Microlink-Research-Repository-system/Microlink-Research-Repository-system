
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/context/auth-context';
import { Loader2, Edit, Badge } from 'lucide-react';
import Link from 'next/link';

export default function AdminProfilePage() {
  const { user, isLoading } = useAuth();

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  if (isLoading || !user) {
    return (
        <div className="flex items-center justify-center h-96">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-muted-foreground mt-1">Your administrator profile information.</p>
        </div>
        <Button asChild>
            <Link href="/dashboard/admin/settings">
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
            </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
                <Avatar className="w-24 h-24 text-3xl">
                    <AvatarImage src={`https://avatar.vercel.sh/${user?.idNumber}.png`} alt={user?.fullName} />
                    <AvatarFallback>{getInitials(user?.fullName || '')}</AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left">
                    <h2 className="text-2xl font-bold">{user?.fullName}</h2>
                    <p className="text-muted-foreground">{user?.idNumber}</p>
                    <div className="mt-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary text-primary-foreground">
                            Administrator
                        </span>
                    </div>
                </div>
            </div>
        </CardContent>
      </Card>

    </div>
  );
}

'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const profileFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.'),
});

const passwordFormSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters.'),
}).refine(data => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from the current password.',
    path: ['newPassword'],
});

export default function AuthorSettingsPage() {
    const { user, login } = useAuth();
    const { toast } = useToast();
    const [isProfileLoading, setIsProfileLoading] = React.useState(false);
    const [isPasswordLoading, setIsPasswordLoading] = React.useState(false);

    const profileForm = useForm<z.infer<typeof profileFormSchema>>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            fullName: user?.fullName || '',
        },
    });

    const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
        resolver: zodResolver(passwordFormSchema),
        defaultValues: {
            currentPassword: '',
            newPassword: '',
        },
    });

    React.useEffect(() => {
        profileForm.setValue('fullName', user?.fullName || '');
    }, [user, profileForm]);

    const onProfileSubmit = async (values: z.infer<typeof profileFormSchema>) => {
        if (!user) return;
        setIsProfileLoading(true);
        try {
            const response = await fetch(`/api/users/${user.idNumber}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullName: values.fullName }),
            });
            const data = await response.json();
            if (response.ok) {
                login(data.user);
                toast({ title: 'Success', description: 'Your profile has been updated.' });
            } else {
                toast({ variant: 'destructive', title: 'Error', description: data.message || 'Failed to update profile.' });
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
        } finally {
            setIsProfileLoading(false);
        }
    };
    
    const onPasswordSubmit = async (values: z.infer<typeof passwordFormSchema>) => {
        if (!user) return;
        setIsPasswordLoading(true);
         try {
            const response = await fetch(`/api/users/${user.idNumber}/password`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(values),
            });
            const data = await response.json();
            if (response.ok) {
                toast({ title: 'Success', description: 'Your password has been changed successfully.' });
                passwordForm.reset();
            } else {
                toast({ variant: 'destructive', title: 'Error', description: data.message || 'Failed to change password.' });
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
        } finally {
            setIsPasswordLoading(false);
        }
    };


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Account Settings</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Update Profile</CardTitle>
          <CardDescription>Manage your public name and ID number.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4 max-w-lg">
                    <FormField
                        control={profileForm.control}
                        name="fullName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="Your full name" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormItem>
                        <FormLabel>ID Number</FormLabel>
                        <Input value={user?.idNumber || ''} disabled />
                        <p className="text-[0.8rem] text-muted-foreground">ID Number cannot be changed.</p>
                     </FormItem>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={isProfileLoading}>
                            {isProfileLoading && <Loader2 className="mr-2" />}
                            Save Changes
                        </Button>
                    </div>
                </form>
            </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your password. Make sure to use a strong one.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...passwordForm}>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4 max-w-lg">
                    <FormField
                        control={passwordForm.control}
                        name="currentPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Current Password</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="••••••••" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={passwordForm.control}
                        name="newPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>New Password</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="••••••••" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="flex justify-end">
                        <Button type="submit" disabled={isPasswordLoading}>
                            {isPasswordLoading && <Loader2 className="mr-2" />}
                            Change Password
                        </Button>
                    </div>
                </form>
            </Form>
        </CardContent>
      </Card>

    </div>
  );
}

'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Submission } from '@/models/Submission';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from './ui/form';

interface RejectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  submission: Submission | null;
  onRejectionSuccess: (updatedSubmission: Submission) => void;
}

const rejectionSchema = z.object({
    rejectionReason: z.string().min(10, 'Rejection reason must be at least 10 characters long.'),
});


export function RejectionDialog({ isOpen, onOpenChange, submission, onRejectionSuccess }: RejectionDialogProps) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);

    const form = useForm<z.infer<typeof rejectionSchema>>({
        resolver: zodResolver(rejectionSchema),
        defaultValues: {
            rejectionReason: '',
        }
    });

    React.useEffect(() => {
        if (!isOpen) {
            form.reset();
        }
    }, [isOpen, form]);

    if (!submission) return null;

    const onSubmit = async (values: z.infer<typeof rejectionSchema>) => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/submissions/${submission._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    status: 'rejected', 
                    rejectionReason: values.rejectionReason 
                }),
            });
            const data = await response.json();
            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'Submission has been rejected.',
                });
                onRejectionSuccess(data.submission);
                onOpenChange(false);
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: data.message || 'Failed to reject submission.',
                });
            }
        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'Error',
                description: 'An unexpected error occurred.',
            });
        } finally {
            setIsLoading(false);
        }
    }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject Submission</DialogTitle>
          <DialogDescription>
            Provide a reason for rejecting the submission: <strong className="font-medium">"{submission.title}"</strong>.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                 <FormField
                    control={form.control}
                    name="rejectionReason"
                    render={({ field }) => (
                        <FormItem>
                            <Label htmlFor="rejectionReason">Rejection Reason</Label>
                            <FormControl>
                                <Textarea
                                    id="rejectionReason"
                                    placeholder="Explain why this submission is being rejected..."
                                    rows={5}
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" variant="destructive" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Reject
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

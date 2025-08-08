
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Submission } from '@/models/Submission';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DeleteSubmissionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  submission: Submission | null;
  onDeleteSuccess: (submissionId: string) => void;
}

export function DeleteSubmissionDialog({ isOpen, onOpenChange, submission, onDeleteSuccess }: DeleteSubmissionDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  if (!submission) return null;

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/submissions/${submission._id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        onDeleteSuccess(submission._id);
        onOpenChange(false);
      } else {
        const data = await response.json();
        toast({
          variant: 'destructive',
          title: 'Error',
          description: data.message || 'Failed to delete submission.',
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
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your publication
            <strong className="font-medium"> "{submission.title}" </strong>
            and remove its data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={isLoading} className="bg-destructive hover:bg-destructive/90">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Yes, delete it
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

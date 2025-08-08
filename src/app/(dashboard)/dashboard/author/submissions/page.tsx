
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileText, PlusCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Submission } from '@/models/Submission';
import { useAuth } from '@/context/auth-context';
import { SubmissionsTable } from '@/components/submissions-table';
import { SubmissionDetailsDialog } from '@/components/submission-details-dialog';
import { DeleteSubmissionDialog } from '@/components/delete-submission-dialog';
import { useToast } from '@/hooks/use-toast';

export default function MyPublicationsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [submissions, setSubmissions] = React.useState<Submission[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [selectedSubmission, setSelectedSubmission] = React.useState<Submission | null>(null);
  const [deletingSubmission, setDeletingSubmission] = React.useState<Submission | null>(null);

  const fetchSubmissions = React.useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/submissions?authorId=${user.idNumber}`);
      if (!response.ok) {
        throw new Error('Failed to fetch your submissions');
      }
      const data = await response.json();
      setSubmissions(data.submissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleView = (submission: Submission) => {
    setSelectedSubmission(submission);
  };

  const handleEdit = (submission: Submission) => {
    router.push(`/dashboard/author/upload?edit=${submission._id}`);
  };

  const handleDelete = (submission: Submission) => {
    setDeletingSubmission(submission);
  };

  const handleDeleteSuccess = (submissionId: string) => {
    setSubmissions(prev => prev.filter(s => s._id !== submissionId));
    toast({
        title: 'Success',
        description: 'Your publication has been deleted.'
    });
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

    if (submissions.length === 0) {
      return (
        <Card>
          <CardHeader>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className='text-center sm:text-left'>
                    <CardTitle>No Publications Yet</CardTitle>
                    <p className="text-muted-foreground mt-2">
                        You have not submitted any research yet.
                    </p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/author/upload">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Submission
                    </Link>
                </Button>
            </div>
          </CardHeader>
           <CardContent>
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-60">
                    <FileText className="h-16 w-16 text-muted-foreground/50" />
                </div>
           </CardContent>
        </Card>
      );
    }

    return (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>My Publications</CardTitle>
                <CardDescription>Manage your submitted research papers and articles.</CardDescription>
              </div>
               <Button asChild>
                  <Link href="/dashboard/author/upload">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add New Submission
                  </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
              <SubmissionsTable 
                submissions={submissions} 
                isAuthorView={true}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
          </CardContent>
        </Card>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Publications</h1>
      {renderContent()}

      <SubmissionDetailsDialog 
          isOpen={!!selectedSubmission}
          onOpenChange={(isOpen) => !isOpen && setSelectedSubmission(null)}
          submission={selectedSubmission}
      />
      <DeleteSubmissionDialog
        isOpen={!!deletingSubmission}
        onOpenChange={(isOpen) => !isOpen && setDeletingSubmission(null)}
        submission={deletingSubmission}
        onDeleteSuccess={handleDeleteSuccess}
      />
    </div>
  );
}

'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, BookOpen, History } from 'lucide-react';
import type { Submission } from '@/models/Submission';
import { SubmissionsTable } from '@/components/submissions-table';
import { SubmissionDetailsDialog } from '@/components/submission-details-dialog';
import { RejectionDialog } from '@/components/rejection-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export default function ContentManagementPage() {
  const [allSubmissions, setAllSubmissions] = React.useState<Submission[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedSubmission, setSelectedSubmission] = React.useState<Submission | null>(null);
  const [rejectionSubmission, setRejectionSubmission] = React.useState<Submission | null>(null);
  const [historyFilter, setHistoryFilter] = React.useState<string>('all');

  const fetchSubmissions = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/submissions');
      if (!response.ok) {
        throw new Error('Failed to fetch submissions');
      }
      const data = await response.json();
      setAllSubmissions(data.submissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleStatusUpdate = (updatedSubmission: Submission) => {
    setAllSubmissions(prev => 
        prev.map(sub => sub._id === updatedSubmission._id ? updatedSubmission : sub)
    );
  };
  
  const handleView = (submission: Submission) => {
    setSelectedSubmission(submission);
  };

  const handleReject = (submission: Submission) => {
    setRejectionSubmission(submission);
  }

  const pendingSubmissions = React.useMemo(() => 
    allSubmissions.filter(s => s.status === 'pending'), 
    [allSubmissions]
  );
  
  const filteredHistorySubmissions = React.useMemo(() => {
    if (historyFilter === 'all') {
      return allSubmissions;
    }
    return allSubmissions.filter(s => s.status === historyFilter);
  }, [allSubmissions, historyFilter]);


  const renderTable = (submissions: Submission[], isEmpty: boolean, emptyTitle: string, emptyDescription: string, emptyIcon: React.ReactNode) => {
    if (isEmpty) {
       return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-96">
          {emptyIcon}
          <h3 className="mt-4 text-lg font-semibold">{emptyTitle}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{emptyDescription}</p>
        </div>
      );
    }
    
    return (
        <div className="overflow-x-auto">
            <SubmissionsTable 
                submissions={submissions}
                onStatusUpdate={handleStatusUpdate}
                onView={handleView}
                onReject={handleReject}
                isAuthorView={false}
            />
        </div>
    )
  }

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


  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Content Management</h1>
      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex">
            <TabsTrigger value="pending">Pending Review ({pendingSubmissions.length})</TabsTrigger>
            <TabsTrigger value="history">Submission History</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>Pending Submissions</CardTitle>
                    <CardDescription>These submissions are awaiting admin approval.</CardDescription>
                </CardHeader>
                <CardContent>
                     {renderTable(
                        pendingSubmissions, 
                        pendingSubmissions.length === 0,
                        "No Pending Submissions",
                        "All submissions have been reviewed.",
                         <BookOpen className="h-16 w-16 text-muted-foreground/50" />
                     )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="history" className="mt-4">
             <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <CardTitle>Submission History</CardTitle>
                            <CardDescription>View all past and present submissions.</CardDescription>
                        </div>
                         <Select value={historyFilter} onValueChange={setHistoryFilter}>
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="approved">Approved</SelectItem>
                                <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                      {renderTable(
                        filteredHistorySubmissions, 
                        allSubmissions.length === 0,
                        "No Submissions Yet",
                        "The repository is empty. No submissions have been made.",
                         <History className="h-16 w-16 text-muted-foreground/50" />
                     )}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>

      <SubmissionDetailsDialog 
          isOpen={!!selectedSubmission}
          onOpenChange={(isOpen) => !isOpen && setSelectedSubmission(null)}
          submission={selectedSubmission}
      />
      <RejectionDialog
        isOpen={!!rejectionSubmission}
        onOpenChange={(isOpen) => !isOpen && setRejectionSubmission(null)}
        submission={rejectionSubmission}
        onRejectionSuccess={handleStatusUpdate}
      />
    </div>
  );
}

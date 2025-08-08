
'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Eye, Loader2, MoreVertical, AlertTriangle, RefreshCw, Trash2, Edit } from 'lucide-react';
import type { Submission } from '@/models/Submission';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import Link from 'next/link';

interface SubmissionsTableProps {
  submissions: Submission[];
  isAuthorView: boolean;
  onStatusUpdate?: (submission: Submission) => void;
  onView?: (submission: Submission) => void;
  onReject?: (submission: Submission) => void;
  onEdit?: (submission: Submission) => void;
  onDelete?: (submission: Submission) => void;
}

export function SubmissionsTable({ submissions, isAuthorView, onStatusUpdate, onView, onReject, onEdit, onDelete }: SubmissionsTableProps) {
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const { toast } = useToast();

  const handleStatusChange = async (submissionId: string, status: 'approved' | 'rejected') => {
    if (status === 'rejected' && onReject) {
        const submissionToReject = submissions.find(s => s._id === submissionId);
        if (submissionToReject) {
            onReject(submissionToReject);
        }
        return;
    }

    setUpdatingId(submissionId);
    try {
      const response = await fetch(`/api/submissions/${submissionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error(`Failed to ${status} submission`);
      }
      const updatedSubmission = await response.json();
      if (onStatusUpdate) {
        onStatusUpdate(updatedSubmission.submission);
      }
       toast({
        title: "Success",
        description: `Submission has been ${status}.`,
      });
    } catch (err) {
       toast({
        variant: "destructive",
        title: "Error",
        description: err instanceof Error ? err.message : 'An unknown error occurred',
      });
    } finally {
        setUpdatingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusBadgeVariant = (status: 'pending' | 'approved' | 'rejected') => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          {!isAuthorView && <TableHead>Author</TableHead>}
          <TableHead>Status</TableHead>
          <TableHead>Submitted On</TableHead>
          <TableHead className='text-right'>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {submissions.map((submission) => (
          <React.Fragment key={submission._id}>
            <TableRow className="animate-fade-in">
              <TableCell className="font-medium">{submission.title}</TableCell>
              {!isAuthorView && <TableCell>{submission.authorName}</TableCell>}
              <TableCell>
                <Badge variant={getStatusBadgeVariant(submission.status)} className="capitalize">
                  {submission.status}
                </Badge>
              </TableCell>
              <TableCell>{formatDate(submission.createdAt)}</TableCell>
              <TableCell className="text-right">
                {updatingId === submission._id ? (
                  <Loader2 className="h-4 w-4 animate-spin ml-auto" />
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onView && (
                          <DropdownMenuItem onClick={() => onView(submission)}>
                              <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                      )}
                      {isAuthorView && onEdit && (
                         <DropdownMenuItem onClick={() => onEdit(submission)}>
                              <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                      )}
                      {!isAuthorView && onStatusUpdate && submission.status !== 'approved' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(submission._id, 'approved')} className="text-green-600">
                          <CheckCircle className="mr-2 h-4 w-4" /> Approve
                        </DropdownMenuItem>
                      )}
                       {!isAuthorView && onReject && submission.status !== 'rejected' && (
                        <DropdownMenuItem onClick={() => onReject(submission)} className="text-red-600 focus:text-red-600">
                          <XCircle className="mr-2 h-4 w-4" /> Reject
                        </DropdownMenuItem>
                      )}
                      {isAuthorView && onDelete && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDelete(submission)} className="text-red-600 focus:text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </TableCell>
            </TableRow>
             {isAuthorView && submission.status === 'rejected' && submission.rejectionReason && (
                 <TableRow>
                    <TableCell colSpan={4}>
                         <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Rejection Reason</AlertTitle>
                            <AlertDescription className="flex items-center justify-between">
                                <p>{submission.rejectionReason}</p>
                                <Button asChild size="sm" onClick={() => onEdit && onEdit(submission)}>
                                    <Link href="#">
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Resubmit
                                    </Link>
                                </Button>
                            </AlertDescription>
                        </Alert>
                    </TableCell>
                </TableRow>
            )}
          </React.Fragment>
        ))}
      </TableBody>
    </Table>
  );
}

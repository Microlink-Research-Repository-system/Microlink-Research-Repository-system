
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
import { Badge } from '@/components/ui/badge';
import type { Submission } from '@/models/Submission';
import { Loader2, Download } from 'lucide-react';

interface SubmissionDetailsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  submission: Submission | null;
}

export function SubmissionDetailsDialog({ isOpen, onOpenChange, submission: initialSubmission }: SubmissionDetailsDialogProps) {
    const [submission, setSubmission] = React.useState<Submission | null>(initialSubmission);
    const [isLoading, setIsLoading] = React.useState(false);

    React.useEffect(() => {
        // When the dialog opens with a new submission, fetch its full data (including fileData)
        if (initialSubmission && isOpen) {
            const fetchFullSubmission = async () => {
                setIsLoading(true);
                try {
                    const response = await fetch(`/api/submissions/${initialSubmission._id}`);
                    if (response.ok) {
                        const data = await response.json();
                        setSubmission(data.submission);
                    } else {
                        // Handle error - maybe show a toast
                        console.error("Failed to fetch full submission");
                    }
                } catch (error) {
                    console.error("Error fetching submission:", error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchFullSubmission();
        }
    }, [initialSubmission, isOpen]);


    if (!initialSubmission) return null;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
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

    const handleDownload = () => {
        if (!submission?.fileData) return;
        try {
            const byteCharacters = atob(submission.fileData);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: submission.fileType });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = submission.fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        } catch (error) {
            console.error("Download failed:", error);
        }
    }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {isLoading || !submission ? (
             <div>
                <DialogHeader>
                    <DialogTitle>Loading Submission...</DialogTitle>
                </DialogHeader>
                <div className="flex items-center justify-center h-96">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
             </div>
        ) : (
            <>
                <DialogHeader>
                <DialogTitle className="truncate pr-8">{submission.title}</DialogTitle>
                <DialogDescription>
                    Submitted by {submission.authorName} on {formatDate(submission.createdAt)}
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-4">
                    <div className="space-y-1">
                        <Label className="text-muted-foreground">Status</Label>
                        <div>
                            <Badge variant={getStatusBadgeVariant(submission.status)} className="capitalize">
                            {submission.status}
                            </Badge>
                        </div>
                    </div>
                     {submission.status === 'rejected' && submission.rejectionReason && (
                        <div className="space-y-1">
                            <Label className="text-muted-foreground">Rejection Reason</Label>
                            <p className="text-sm border border-destructive/50 bg-destructive/10 p-3 rounded-md">{submission.rejectionReason}</p>
                        </div>
                    )}
                    <div className="space-y-1">
                        <Label className="text-muted-foreground">Abstract</Label>
                        <p className="text-sm border p-3 rounded-md bg-muted/20">{submission.abstract}</p>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-muted-foreground">Keywords</Label>
                        <div className="flex flex-wrap gap-2">
                            {submission.keywords.map((tag) => (
                                <Badge key={tag} variant="secondary">
                                {tag}
                                </Badge>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <Label className="text-muted-foreground">Document</Label>
                        <div className="flex items-center justify-between rounded-md border p-3">
                             <p className="text-sm truncate pr-2">{submission.fileName} ({(submission.fileSize / 1024 / 1024).toFixed(2)} MB)</p>
                             <Button size="sm" onClick={handleDownload} disabled={!submission.fileData}>
                                <Download className="mr-2 h-4 w-4" />
                                Download
                             </Button>
                        </div>

                    </div>
                </div>
                <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </>
        )}
      </DialogContent>
    </Dialog>
  );
}

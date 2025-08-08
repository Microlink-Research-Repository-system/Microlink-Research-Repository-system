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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { plagiarismReport, type PlagiarismReportInput, type PlagiarismReportOutput } from '@/ai/flows/plagiarism-report';

// A simpler item type for the dialog props to decouple it from a specific data model
interface DialogItem {
  id: string;
  title: string;
  content: string; // The content to be checked
}

interface PlagiarismReportDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  item: DialogItem;
}

export function PlagiarismReportDialog({ isOpen, setIsOpen, item }: PlagiarismReportDialogProps) {
  const { toast } = useToast();
  const [userReport, setUserReport] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<PlagiarismReportOutput | null>(null);
  const [isResultAlertOpen, setIsResultAlertOpen] = React.useState(false);

  React.useEffect(() => {
    if (result) {
      setIsOpen(false);
      setIsResultAlertOpen(true);
    }
  }, [result, setIsOpen]);

   React.useEffect(() => {
    if (!isOpen) {
      setUserReport('');
      setResult(null);
      setIsLoading(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userReport.length < 10) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Report must be at least 10 characters long.'
        });
        return;
    }
    
    setIsLoading(true);

    try {
        const input: PlagiarismReportInput = {
            itemTitle: item.title,
            itemContent: item.content,
            userReport: userReport,
        };
        const reportResult = await plagiarismReport(input);
        setResult(reportResult);
    } catch (error) {
        console.error(error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'An unexpected error occurred while processing your report.'
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Report Plagiarism</DialogTitle>
              <DialogDescription>
                Report potential plagiarism for the item: <strong className="font-medium">"{item.title}"</strong>.
                Please provide a brief explanation for your suspicion.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid w-full gap-1.5">
                <Label htmlFor="userReport">Your Report</Label>
                <Textarea
                  id="userReport"
                  name="userReport"
                  placeholder="Explain why you believe this item may contain plagiarism..."
                  rows={5}
                  value={userReport}
                  onChange={(e) => setUserReport(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} disabled={isLoading}>Cancel</Button>
               <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Report
            </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isResultAlertOpen} onOpenChange={setIsResultAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Plagiarism Analysis Complete</AlertDialogTitle>
            <AlertDialogDescription>
              {result?.isPlagiarismLikely ? (
                <span className='text-destructive'>Plagiarism is likely. </span>
              ) : (
                <span className='text-primary'>Plagiarism is unlikely. </span>
              )}
              {result?.summary}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setIsResultAlertOpen(false)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

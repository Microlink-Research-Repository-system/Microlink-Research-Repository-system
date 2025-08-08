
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
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ContactAuthorDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  authorName: string;
  itemTitle: string;
}

export function ContactAuthorDialog({ isOpen, setIsOpen, authorName, itemTitle }: ContactAuthorDialogProps) {
  const { toast } = useToast();
  const [message, setMessage] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) {
      setMessage('');
      setIsLoading(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.length < 10) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Message must be at least 10 characters long.'
        });
        return;
    }
    
    setIsLoading(true);

    // Simulate sending a notification
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    setIsOpen(false);
    toast({
        title: 'Message Sent!',
        description: `Your message regarding "${itemTitle}" has been sent to ${authorName}.`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Contact {authorName}</DialogTitle>
            <DialogDescription>
              Your message will be sent as a notification to the author regarding the publication: <strong className="font-medium">"{itemTitle}"</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                id="message"
                name="message"
                placeholder={`Type your message to ${authorName} here...`}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} disabled={isLoading}>Cancel</Button>
             <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Notification
          </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

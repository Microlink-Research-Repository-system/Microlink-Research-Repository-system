
'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bookmark, Calendar, Download, Flag, Star, UserCircle, Eye, MessageCircle, FileWarning } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlagiarismReportDialog } from './plagiarism-report-dialog';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import type { Submission } from '@/models/Submission';
import { cn } from '@/lib/utils';
import { ContactAuthorDialog } from './contact-author-dialog';


interface RepositoryItemProps {
  item: Submission;
  initialIsBookmarked?: boolean;
  onBookmarkToggle?: (itemId: string, isBookmarked: boolean) => void;
}

export function RepositoryItem({ item, initialIsBookmarked = false, onBookmarkToggle }: RepositoryItemProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isBookmarked, setIsBookmarked] = React.useState(initialIsBookmarked);
  const [isReportDialogOpen, setIsReportDialogOpen] = React.useState(false);
  const [isContactDialogOpen, setIsContactDialogOpen] = React.useState(false);


  React.useEffect(() => {
    setIsBookmarked(initialIsBookmarked);
  }, [initialIsBookmarked]);

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Prevent navigation if a button or link was clicked
    if ((e.target as HTMLElement).closest('button, a')) {
      return;
    }
    router.push(`/research/${item._id}`);
  };

  const handleBookmarkClick = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication required',
        description: 'You must be logged in to bookmark items.',
      });
      return;
    }

    const newBookmarkState = !isBookmarked;
    setIsBookmarked(newBookmarkState);
    if(onBookmarkToggle) {
        onBookmarkToggle(item._id, newBookmarkState);
    }

    try {
      const response = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.idNumber, itemId: item._id, isBookmarked: newBookmarkState }),
      });

      if (!response.ok) {
        // Revert state if API call fails
        setIsBookmarked(!newBookmarkState);
        if(onBookmarkToggle) {
            onBookmarkToggle(item._id, !newBookmarkState);
        }
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to update bookmark. Please try again.',
        });
      }
    } catch (error) {
        setIsBookmarked(!newBookmarkState);
        if(onBookmarkToggle) {
            onBookmarkToggle(item._id, !newBookmarkState);
        }
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'An unexpected error occurred. Please try again.',
        });
    }
  };
  
    const handleDownload = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Authentication required', description: 'You must be logged in to download items.' });
            return;
        }
        try {
            const response = await fetch(`/api/submissions/${item._id}`);
            if (!response.ok) throw new Error('Failed to fetch file data.');
            
            const submissionData = await response.json();
            const fileData = submissionData.submission.fileData;

            if (!fileData) {
                 toast({ variant: 'destructive', title: 'Error', description: 'File data is not available for this submission.' });
                 return;
            };

            await fetch(`/api/submissions/${item._id}/download`, { method: 'POST' });

            const byteCharacters = atob(fileData);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: item.fileType });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = item.fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        } catch (error) {
            console.error("Download failed:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to download file.' });
        }
    }

    const getAiHint = (title: string) => {
        return title.toLowerCase().split(' ').slice(0, 2).join(' ');
    }
    
    const tagVariant = (tag?: string) => {
      switch(tag) {
        case 'TOP DOWNLOAD': return 'bg-orange-500 hover:bg-orange-600';
        case 'FEATURED': return 'bg-purple-500 hover:bg-purple-600';
        case 'NEW': return 'bg-green-500 hover:bg-green-600';
        default: return 'bg-primary';
      }
    }


  return (
    <>
      <Card 
        className="flex flex-col h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 overflow-hidden relative group cursor-pointer"
        onClick={handleCardClick}
      >
        <div className="relative w-full h-48 bg-muted">
             {item.tag && (
                <Badge className={cn('absolute top-3 left-3 z-10 text-white', tagVariant(item.tag))}>
                    {item.tag}
                </Badge>
            )}
            <Image
                src={item.featuredImage || 'https://placehold.co/600x400.png'}
                alt={`Featured image for ${item.title}`}
                fill
                className="object-cover"
                data-ai-hint={getAiHint(item.title)}
            />
        </div>
        <CardHeader className='pb-3'>
          <CardTitle className="font-headline text-lg leading-tight">{item.title}</CardTitle>
          <CardDescription className="flex items-center gap-2 pt-2 text-sm">
             <UserCircle className="w-4 h-4" /> {item.authorName}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow space-y-3 pb-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {item.views || 0} Views</span>
            <span className="flex items-center gap-1"><Download className="w-4 h-4" /> {item.downloads || 0} Downloads</span>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between w-full mt-auto border-t pt-4">
            <div>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    Download
                </Button>
               <Button variant="outline" size="sm" className="ml-2" onClick={() => setIsContactDialogOpen(true)}>
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Contact
               </Button>
            </div>
             <Button
                variant="ghost"
                size="icon"
                onClick={handleBookmarkClick}
                className="text-muted-foreground hover:text-primary transition-colors h-8 w-8"
                disabled={!user}
              >
                <Bookmark className={`h-5 w-5 ${isBookmarked ? 'fill-primary text-primary' : ''}`} />
              </Button>
        </CardFooter>
      </Card>
      {user && (
        <>
            <PlagiarismReportDialog 
                isOpen={isReportDialogOpen} 
                setIsOpen={setIsReportDialogOpen} 
                item={{
                    id: item._id,
                    title: item.title,
                    content: item.abstract // Note: we don't have full content here, using abstract as a proxy
                }}
            />
            <ContactAuthorDialog
                isOpen={isContactDialogOpen}
                setIsOpen={setIsContactDialogOpen}
                authorName={item.authorName}
                itemTitle={item.title}
            />
        </>
      )}
    </>
  );
}

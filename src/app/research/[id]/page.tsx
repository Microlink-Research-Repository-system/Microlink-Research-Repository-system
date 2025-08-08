
'use client';

import * as React from 'react';
import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserCircle, Calendar, Download, MessageSquare, FileWarning, ArrowLeft, Eye, Star } from 'lucide-react';
import type { Submission } from '@/models/Submission';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { ContactAuthorDialog } from '@/components/contact-author-dialog';
import { Textarea } from '@/components/ui/textarea';

function StarRating({ rating, setRating, disabled }: { rating: number; setRating: (rating: number) => void; disabled: boolean }) {
    return (
        <div className="flex gap-1">
            {[...Array(5)].map((_, index) => {
                const starValue = index + 1;
                return (
                    <button
                        type="button"
                        key={starValue}
                        onClick={() => !disabled && setRating(starValue)}
                        className={`transition-colors ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                        disabled={disabled}
                    >
                        <Star className={`w-6 h-6 ${starValue <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30'}`} />
                    </button>
                );
            })}
        </div>
    );
}

export default function ResearchDetailsPage() {
  const [submission, setSubmission] = React.useState<Submission | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const params = useParams();
  const id = params.id as string;
  const [isContactDialogOpen, setIsContactDialogOpen] = React.useState(false);
  const [reviewRating, setReviewRating] = React.useState(0);
  const [reviewComment, setReviewComment] = React.useState('');
  const [isSubmittingReview, setIsSubmittingReview] = React.useState(false);

  React.useEffect(() => {
    if (id) {
      const fetchSubmission = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await fetch(`/api/submissions/${id}`);
          if (!response.ok) {
            if (response.status === 404) {
              setError('Submission not found');
            } else {
              throw new Error('Failed to fetch submission details');
            }
          } else {
            const data = await response.json();
            setSubmission(data.submission);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
          setIsLoading(false);
        }
      };
      fetchSubmission();
    }
  }, [id]);

  const handleDownload = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Authentication required', description: 'You must be logged in to download items.' });
      return;
    }
    if (!submission?.fileData) {
      toast({ variant: 'destructive', title: 'Error', description: 'File data is not available.' });
      return;
    }
    try {
      // Increment download count
      await fetch(`/api/submissions/${submission._id}/download`, { method: 'POST' });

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
      
      // Optimistically update the download count on the frontend
      setSubmission(prev => prev ? { ...prev, downloads: (prev.downloads || 0) + 1 } : null);

    } catch (err) {
      console.error("Download failed:", err);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to download file.' });
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !submission) return;
    if (reviewRating === 0) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select a star rating.'});
        return;
    }
     if (reviewComment.length < 10) {
        toast({ variant: 'destructive', title: 'Error', description: 'Review comment must be at least 10 characters.'});
        return;
    }

    setIsSubmittingReview(true);
    try {
        const response = await fetch('/api/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                submissionId: submission._id,
                authorId: submission.authorId,
                submissionTitle: submission.title,
                reviewerId: user.idNumber,
                reviewerName: user.fullName,
                rating: reviewRating,
                comment: reviewComment,
            }),
        });

        if (response.ok) {
            toast({ title: 'Success', description: 'Your review has been submitted.'});
            setReviewRating(0);
            setReviewComment('');
        } else {
            const errorData = await response.json();
            toast({ variant: 'destructive', title: 'Error', description: errorData.message || 'Failed to submit review.'});
        }

    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.'});
    } finally {
        setIsSubmittingReview(false);
    }

  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
        <div className="flex h-[80vh] items-center justify-center text-center">
            <div>
                <h1 className="text-3xl font-bold text-destructive">{error}</h1>
                <p className="text-muted-foreground mt-2">The requested research paper could not be found.</p>
                <Button asChild className="mt-6">
                    <Link href="/">
                        <ArrowLeft className="mr-2" />
                        Back to Home
                    </Link>
                </Button>
            </div>
      </div>
    );
  }
  
  if (!submission) {
    return notFound();
  }


  return (
    <>
    <div className="container py-12">
        <div className="max-w-4xl mx-auto">
             <Button variant="outline" asChild className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2" />
                    Back to all research
                </Link>
            </Button>
            <main>
                <article>
                    <header className="space-y-4 mb-8">
                        <h1 className="text-4xl font-bold tracking-tight font-headline">{submission.title}</h1>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <UserCircle className="w-5 h-5" />
                                <span>{submission.authorName}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                <span>{formatDate(submission.createdAt)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Eye className="w-5 h-5" />
                                <span>{submission.views || 0} views</span>
                            </div>
                             <div className="flex items-center gap-2">
                                <Download className="w-5 h-5" />
                                <span>{submission.downloads || 0} downloads</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {submission.keywords.map(keyword => (
                                <Badge key={keyword} variant="secondary">{keyword}</Badge>
                            ))}
                        </div>
                    </header>
                    
                    <div className="relative w-full h-96 rounded-lg overflow-hidden mb-8">
                         <Image
                            src={submission.featuredImage || 'https://placehold.co/1200x600.png'}
                            alt={`Featured image for ${submission.title}`}
                            fill
                            className="object-cover"
                        />
                    </div>

                    <div className="prose dark:prose-invert max-w-none">
                        <h2 className="text-2xl font-semibold mb-4">Abstract</h2>
                        <p>{submission.abstract}</p>
                    </div>

                    <Separator className="my-8" />
                    
                    <div className="grid md:grid-cols-2 gap-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Download Publication</CardTitle>
                                <CardDescription>Get the full document for your offline use and citation.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button className="w-full" onClick={handleDownload}>
                                    <Download className="mr-2" />
                                    Download ({ (submission.fileSize / 1024 / 1024).toFixed(2) } MB)
                                </Button>
                            </CardContent>
                        </Card>
                        
                        <Card id="chat">
                             <CardHeader>
                                <CardTitle>Contact Author</CardTitle>
                                <CardDescription>Have a question? Send a notification to the author.</CardDescription>
                            </CardHeader>
                             <CardContent>
                                <Button className="w-full" onClick={() => setIsContactDialogOpen(true)} disabled={!user}>
                                    <MessageSquare className="mr-2" />
                                    Contact {submission.authorName}
                                </Button>
                                {!user && <p className="text-xs text-center mt-2 text-muted-foreground">You must be logged in to contact authors.</p>}
                            </CardContent>
                        </Card>
                    </div>
                     <Separator className="my-8" />
                     <div>
                        <h2 className="text-2xl font-semibold mb-4">Leave a Review</h2>
                        {user ? (
                             <Card>
                                <CardContent className="p-6">
                                   <form onSubmit={handleReviewSubmit} className="space-y-4">
                                        <div>
                                            <label className="font-medium mb-2 block">Your Rating</label>
                                            <StarRating rating={reviewRating} setRating={setReviewRating} disabled={isSubmittingReview} />
                                        </div>
                                        <div>
                                            <label htmlFor="review-comment" className="font-medium mb-2 block">Your Comment</label>
                                            <Textarea
                                                id="review-comment"
                                                placeholder="Share your thoughts on this publication..."
                                                rows={4}
                                                value={reviewComment}
                                                onChange={(e) => setReviewComment(e.target.value)}
                                                disabled={isSubmittingReview}
                                            />
                                        </div>
                                        <div className="flex justify-end">
                                            <Button type="submit" disabled={isSubmittingReview}>
                                                {isSubmittingReview && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Submit Review
                                            </Button>
                                        </div>
                                   </form>
                                </CardContent>
                             </Card>
                        ) : (
                            <Card className="text-center p-8">
                                <CardTitle>Log in to leave a review</CardTitle>
                                <CardDescription className="mt-2">You need to be logged in to rate and review publications.</CardDescription>
                                <Button asChild className="mt-4">
                                    <Link href="/login">Login</Link>
                                </Button>
                            </Card>
                        )}
                    </div>
                </article>
            </main>
        </div>
    </div>
     {submission && user && (
        <ContactAuthorDialog
          isOpen={isContactDialogOpen}
          setIsOpen={setIsContactDialogOpen}
          authorName={submission.authorName}
          itemTitle={submission.title}
        />
      )}
    </>
  );
}

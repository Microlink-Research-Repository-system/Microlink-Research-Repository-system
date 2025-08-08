
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Loader2, MessageSquare, Book, CornerDownRight, Send } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import type { Review } from '@/models/Review';
import { Badge } from '@/components/ui/badge';
import type { Submission } from '@/models/Submission';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

type ReviewWithSubmissionTitle = Review & { submissionTitle: string };

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = React.useState<ReviewWithSubmissionTitle[]>([]);
  const [submissions, setSubmissions] = React.useState<Submission[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [publicationFilter, setPublicationFilter] = React.useState('all');
  const [replyingTo, setReplyingTo] = React.useState<string | null>(null);
  const [replyContent, setReplyContent] = React.useState('');
  const [isSubmittingReply, setIsSubmittingReply] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      setIsLoading(true);
      setError(null);
      try {
        const [reviewsResponse, submissionsResponse] = await Promise.all([
            fetch(`/api/reviews?authorId=${user.idNumber}`),
            fetch(`/api/submissions?authorId=${user.idNumber}`)
        ]);
        
        if (!reviewsResponse.ok) throw new Error('Failed to fetch your reviews');
        if (!submissionsResponse.ok) throw new Error('Failed to fetch your publications');

        const reviewsData = await reviewsResponse.json();
        const submissionsData = await submissionsResponse.json();
        
        setReviews(reviewsData.reviews);
        setSubmissions(submissionsData.submissions);

      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);
  
  const filteredReviews = React.useMemo(() => {
    if (publicationFilter === 'all') {
        return reviews;
    }
    return reviews.filter(review => review.submissionId === publicationFilter);
  }, [reviews, publicationFilter]);

  const handleReplyToggle = (reviewId: string, currentReply?: string) => {
    if (replyingTo === reviewId) {
        setReplyingTo(null);
        setReplyContent('');
    } else {
        setReplyingTo(reviewId);
        setReplyContent(currentReply || '');
    }
  };

  const handleReplySubmit = async (reviewId: string) => {
    if (replyContent.trim().length < 10) {
        toast({ variant: 'destructive', title: 'Error', description: 'Reply must be at least 10 characters.' });
        return;
    }
    setIsSubmittingReply(true);
    try {
        const response = await fetch(`/api/reviews/${reviewId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ authorReply: replyContent }),
        });

        if (!response.ok) {
            throw new Error('Failed to submit reply');
        }

        const updatedReview = await response.json();
        setReviews(prev => prev.map(r => r._id === reviewId ? updatedReview.review : r));
        toast({ title: 'Success', description: 'Your reply has been posted.' });
        setReplyingTo(null);
        setReplyContent('');

    } catch (err) {
        toast({ variant: 'destructive', title: 'Error', description: err instanceof Error ? err.message : 'An unknown error occurred.' });
    } finally {
        setIsSubmittingReply(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`w-5 h-5 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/50'}`} />
        ))}
      </div>
    );
  };
  
  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    return names.map(n => n[0]).join('').toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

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

    if (reviews.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-96">
          <MessageSquare className="h-16 w-16 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No Reviews Yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Your publications have not received any ratings or reviews.
          </p>
        </div>
      );
    }
    
    if (filteredReviews.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-96">
                <MessageSquare className="h-16 w-16 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No Reviews for this Publication</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                    Try selecting another publication from the filter.
                </p>
            </div>
        );
    }


    return (
      <div className="space-y-6">
        {filteredReviews.map(review => (
            <Card key={review._id} className="animate-fade-in">
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={`https://avatar.vercel.sh/${review.reviewerId}.png`} alt={review.reviewerName} />
                                    <AvatarFallback>{getInitials(review.reviewerName)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{review.reviewerName}</p>
                                    <p className="text-sm text-muted-foreground">{formatDate(review.createdAt)}</p>
                                </div>
                            </div>
                        </div>
                        {renderStars(review.rating)}
                    </div>
                </CardHeader>
                <CardContent>
                    <div className='border-l-2 pl-4 mb-4'>
                         <p className="text-muted-foreground">{review.comment}</p>
                    </div>
                     <div className='flex items-center gap-2 text-sm text-muted-foreground mb-4'>
                         <Book className='w-4 h-4' />
                         <span>Reviewed on:</span>
                         <Badge variant="outline">{review.submissionTitle}</Badge>
                    </div>

                    {review.authorReply && (
                        <div className="ml-8 mt-4 p-4 bg-muted/50 rounded-lg">
                           <div className="flex items-center gap-2 mb-2">
                               <CornerDownRight className="w-4 h-4 text-muted-foreground" />
                               <Avatar className='w-6 h-6'>
                                     <AvatarImage src={`https://avatar.vercel.sh/${user?.idNumber}.png`} alt={user?.fullName} />
                                    <AvatarFallback>{getInitials(user?.fullName || '')}</AvatarFallback>
                               </Avatar>
                               <p className="font-semibold text-sm">Your Reply</p>
                           </div>
                           <p className="text-sm text-muted-foreground pl-6">{review.authorReply}</p>
                        </div>
                    )}
                    
                    <div className="mt-4 flex justify-end">
                        <Button variant="ghost" size="sm" onClick={() => handleReplyToggle(review._id!, review.authorReply)}>
                           {replyingTo === review._id ? 'Cancel' : (review.authorReply ? 'Edit Reply' : 'Reply')}
                        </Button>
                    </div>
                    
                    {replyingTo === review._id && (
                        <div className="mt-4 space-y-2">
                           <Textarea 
                                placeholder="Write your reply..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                disabled={isSubmittingReply}
                           />
                           <div className="flex justify-end">
                                <Button size="sm" onClick={() => handleReplySubmit(review._id!)} disabled={isSubmittingReply}>
                                     {isSubmittingReply && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                     <Send className="mr-2 h-4 w-4" />
                                    Submit Reply
                                </Button>
                           </div>
                        </div>
                    )}

                </CardContent>
            </Card>
        ))}
      </div>
    );
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Received Reviews</h1>
      <Card>
        <CardHeader>
             <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <CardTitle>Ratings & Reviews</CardTitle>
                    <CardDescription>See what users are saying about your publications.</CardDescription>
                </div>
                <Select value={publicationFilter} onValueChange={setPublicationFilter} disabled={isLoading || submissions.length === 0}>
                    <SelectTrigger className="w-full sm:w-[280px]">
                        <SelectValue placeholder="Filter by publication" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Publications</SelectItem>
                        {submissions.map(sub => (
                            <SelectItem key={sub._id} value={sub._id}>{sub.title}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}

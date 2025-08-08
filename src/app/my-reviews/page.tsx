
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Loader2, MessageSquare, Book, CornerDownRight } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import type { Review } from '@/models/Review';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function MyReviewsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = React.useState<Review[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
        router.push('/login');
        return;
    }

    const fetchReviews = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/reviews?reviewerId=${user.idNumber}`);
        
        if (!response.ok) throw new Error('Failed to fetch your reviews');

        const reviewsData = await response.json();
        setReviews(reviewsData.reviews);

      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
  }, [user, isAuthLoading, router]);
  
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
    if (isLoading || isAuthLoading) {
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
            You haven't submitted any reviews yet.
          </p>
           <Button asChild className="mt-4">
              <Link href="/#explore">Explore Research</Link>
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {reviews.map(review => (
            <Card key={review._id} className="animate-fade-in">
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                         <div className='flex items-center gap-2 text-muted-foreground'>
                             <Book className='w-5 h-5' />
                             <p className='font-semibold'>
                                <Link href={`/research/${review.submissionId}`} className="hover:underline">
                                    {review.submissionTitle}
                                </Link>
                             </p>
                        </div>
                        {renderStars(review.rating)}
                    </div>
                </CardHeader>
                <CardContent>
                    <div className='flex items-start gap-4'>
                        <Avatar>
                            <AvatarImage src={`https://avatar.vercel.sh/${review.reviewerId}.png`} alt={review.reviewerName} />
                            <AvatarFallback>{getInitials(review.reviewerName)}</AvatarFallback>
                        </Avatar>
                        <div className='flex-1'>
                             <div className="flex items-center justify-between">
                                <p className="font-semibold">{review.reviewerName}</p>
                                <p className="text-sm text-muted-foreground">{formatDate(review.createdAt!)}</p>
                            </div>
                            <div className='border-l-2 pl-4 mt-2'>
                                <p className="text-muted-foreground">{review.comment}</p>
                            </div>
                        </div>
                    </div>

                    {review.authorReply && (
                        <div className="ml-8 mt-4 p-4 bg-muted/50 rounded-lg">
                           <div className="flex items-center gap-2 mb-2">
                               <CornerDownRight className="w-4 h-4 text-muted-foreground" />
                               <p className="font-semibold text-sm">Author's Reply</p>
                           </div>
                           <p className="text-sm text-muted-foreground pl-6">{review.authorReply}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        ))}
      </div>
    );
  };

  return (
    <div className='container py-12'>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Reviews</h1>
        {renderContent()}
      </div>
    </div>
  );
}

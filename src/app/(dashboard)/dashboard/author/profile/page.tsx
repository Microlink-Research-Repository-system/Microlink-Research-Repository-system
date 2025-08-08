
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/context/auth-context';
import type { Submission } from '@/models/Submission';
import { Loader2, FileText, Eye, Download, Edit, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AuthorProfilePage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = React.useState<Submission[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (user?.idNumber) {
      const fetchSubmissions = async () => {
        setIsLoading(true);
        try {
          const response = await fetch(`/api/submissions?authorId=${user.idNumber}`);
          if (!response.ok) {
            throw new Error('Failed to fetch submissions');
          }
          const data = await response.json();
          setSubmissions(data.submissions);
        } catch (error) {
          console.error(error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchSubmissions();
    }
  }, [user]);

  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };
  
  const totalPublications = submissions.length;
  const totalViews = submissions.reduce((sum, sub) => sum + (sub.views || 0), 0);
  const totalDownloads = submissions.reduce((sum, sub) => sum + (sub.downloads || 0), 0);

  const stats = [
    { title: "Publications", value: totalPublications.toString(), icon: <FileText className="w-5 h-5 text-muted-foreground" /> },
    { title: "Total Views", value: totalViews.toLocaleString(), icon: <Eye className="w-5 h-5 text-muted-foreground" /> },
    { title: "Total Downloads", value: totalDownloads.toLocaleString(), icon: <Download className="w-5 h-5 text-muted-foreground" /> },
  ];

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-96">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-muted-foreground mt-1">Your public author profile and publication summary.</p>
        </div>
        <Button asChild>
            <Link href="/dashboard/author/settings">
                <Edit className="mr-2" />
                Edit Profile
            </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
                <Avatar className="w-24 h-24 text-3xl">
                    <AvatarImage src={`https://avatar.vercel.sh/${user?.idNumber}.png`} alt={user?.fullName} />
                    <AvatarFallback>{getInitials(user?.fullName || '')}</AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left">
                    <h2 className="text-2xl font-bold">{user?.fullName}</h2>
                    <p className="text-muted-foreground">{user?.idNumber}</p>
                    <div className="mt-4 grid grid-cols-3 gap-4">
                        {stats.map(stat => (
                             <div key={stat.title} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                                {stat.icon}
                                <div>
                                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                                    <p className="font-bold text-lg">{stat.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>My Publications</CardTitle>
          <CardDescription>A list of all your submitted research.</CardDescription>
        </CardHeader>
        <CardContent>
          {submissions.length > 0 ? (
            <ul className="space-y-4">
                {submissions.map(submission => (
                    <li key={submission._id} className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/50 transition-colors">
                        <div>
                            <p className="font-semibold">{submission.title}</p>
                            <p className="text-sm text-muted-foreground">
                                {new Date(submission.createdAt).toLocaleDateString()} &bull; <span className="capitalize">{submission.status}</span>
                            </p>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                           <Link href={`/research/${submission._id}`}>
                             View Publication <ArrowRight className="ml-2" />
                           </Link>
                        </Button>
                    </li>
                ))}
            </ul>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
                You have not published any research yet.
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}

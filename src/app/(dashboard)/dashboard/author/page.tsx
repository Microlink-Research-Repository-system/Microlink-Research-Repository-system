
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileText, Star, UserCircle, Upload, Settings, BarChart3, Eye, Quote, ArrowRight, Download, Loader2 } from 'lucide-react';
import { RepositoryGrowthChart } from '@/components/charts/repository-growth-chart';
import { ContentByCategoryChart } from '@/components/charts/content-by-category-chart';
import { useAuth } from '@/context/auth-context';
import type { Submission } from '@/models/Submission';

export default function AuthorDashboardPage() {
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
        } else if (user) {
            setIsLoading(false);
        }
    }, [user]);

    const totalPublications = submissions.length;
    const totalViews = submissions.reduce((sum, sub) => sum + (sub.views || 0), 0);
    const totalDownloads = submissions.reduce((sum, sub) => sum + (sub.downloads || 0), 0);

  const stats = [
    { title: "Total Publications", value: totalPublications.toString(), icon: <FileText className="w-6 h-6 text-muted-foreground" /> },
    { title: "Total Views", value: totalViews.toLocaleString(), icon: <Eye className="w-6 h-6 text-muted-foreground" /> },
    { title: "Total Downloads", value: totalDownloads.toLocaleString(), icon: <Download className="w-6 h-6 text-muted-foreground" /> },
  ];

  const features = [
    {
      title: "Upload New",
      description: "Submit a new research paper or article.",
      href: "/dashboard/author/upload",
      icon: <Upload className="w-8 h-8 text-primary" />,
    },
    {
      title: "My Profile",
      description: "Update your public author profile.",
      href: "/dashboard/author/profile",
      icon: <UserCircle className="w-8 h-8 text-primary" />,
    },
    {
      title: "Settings",
      description: "Manage your account settings.",
      href: "/dashboard/author/settings",
      icon: <Settings className="w-8 h-8 text-primary" />,
    },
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
       <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Author Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome! Manage your publications and track your impact.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map(stat => (
            <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    {stat.icon}
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">Updated just now</p>
                </CardContent>
            </Card>
        ))}
      </div>
      
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Publication Views Over Time</CardTitle>
            <CardDescription>
              Monthly views of your publications over the last year.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <RepositoryGrowthChart />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Publications by Category</CardTitle>
             <CardDescription>Breakdown of your publications by research area.</CardDescription>
          </CardHeader>
          <CardContent>
             <ContentByCategoryChart />
          </CardContent>
        </Card>
      </div>
      
       <div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Quick Actions</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-4">
            {features.map((feature) => (
            <Card key={feature.title} className="flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                    <div className="flex-shrink-0">{feature.icon}</div>
                    <div>
                        <CardTitle className="text-xl">{feature.title}</CardTitle>
                        <CardDescription>{feature.description}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="mt-auto flex justify-end">
                <Button asChild variant="outline">
                    <Link href={feature.href}>
                    Go to {feature.title} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
                </CardContent>
            </Card>
            ))}
        </div>
      </div>
    </div>
  );
}

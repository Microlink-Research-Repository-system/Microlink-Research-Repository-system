
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users, FileText, BookOpen, Settings, BarChart3, ArrowRight, Activity, Download, Loader2 } from 'lucide-react';
import { RepositoryGrowthChart } from '@/components/charts/repository-growth-chart';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SubmissionsOverTimeChart } from '@/components/charts/submissions-over-time-chart';
import { ContentByCategoryChart } from '@/components/charts/content-by-category-chart';
import type { User } from '@/models/User';
import type { Submission } from '@/models/Submission';

export default function AdminDashboardPage() {
    const [stats, setStats] = React.useState([
        { title: "Total Users", value: "0", icon: <Users className="w-6 h-6 text-muted-foreground" /> },
        { title: "Total Submissions", value: "0", icon: <FileText className="w-6 h-6 text-muted-foreground" /> },
        { title: "Total Downloads", value: "0", icon: <Download className="w-6 h-6 text-muted-foreground" /> },
    ]);
    const [recentSubmissions, setRecentSubmissions] = React.useState<Submission[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [usersRes, submissionsRes, pendingRes] = await Promise.all([
                    fetch('/api/users'),
                    fetch('/api/submissions'),
                    fetch('/api/submissions?status=pending')
                ]);

                const usersData = await usersRes.json();
                const submissionsData = await submissionsRes.json();
                const pendingData = await pendingRes.json();

                const totalUsers = usersData.users?.length || 0;
                const totalSubmissions = submissionsData.submissions?.length || 0;
                const totalDownloads = submissionsData.submissions?.reduce((sum: number, sub: Submission) => sum + (sub.downloads || 0), 0) || 0;
                
                setStats([
                    { title: "Total Users", value: totalUsers.toLocaleString(), icon: <Users className="w-6 h-6 text-muted-foreground" /> },
                    { title: "Total Submissions", value: totalSubmissions.toLocaleString(), icon: <FileText className="w-6 h-6 text-muted-foreground" /> },
                    { title: "Total Downloads", value: totalDownloads.toLocaleString(), icon: <Download className="w-6 h-6 text-muted-foreground" /> },
                ]);

                setRecentSubmissions(pendingData.submissions?.slice(0, 5) || []);

            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

  const features = [
    {
      title: "User Management",
      description: "Manage all users in the system.",
      href: "/dashboard/admin/users",
      icon: <Users className="w-8 h-8 text-primary" />,
    },
    {
      title: "Content Management",
      description: "Oversee and moderate all submitted content.",
      href: "/dashboard/admin/content",
      icon: <BookOpen className="w-8 h-8 text-primary" />,
    },
    {
        title: "Analytics",
        description: "View repository statistics and insights.",
        href: "/dashboard/admin/analytics",
        icon: <BarChart3 className="w-8 h-8 text-primary" />,
    },
    {
      title: "My Profile",
      description: "View and manage your admin profile.",
      href: "/dashboard/admin/profile",
      icon: <FileText className="w-8 h-8 text-primary" />,
    },
    {
      title: "System Settings",
      description: "Configure application-wide settings.",
      href: "/dashboard/admin/settings",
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
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome, Admin! From here you can manage the entire repository system.</p>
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
      
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Repository Growth</CardTitle>
            <CardDescription>
              A visual overview of new submissions over the last 7 months.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <RepositoryGrowthChart />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
                <Activity className="w-6 h-6"/>
                Recent Pending Submissions
             </CardTitle>
            <CardDescription>
              The latest submissions awaiting your review.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentSubmissions.length > 0 ? (
                <Table>
                <TableBody>
                    {recentSubmissions.map((submission) => (
                        <TableRow key={submission._id}>
                            <TableCell>
                                <div className="font-medium truncate" title={submission.title}>{submission.title}</div>
                                <div className="text-sm text-muted-foreground">by {submission.authorName}</div>
                            </TableCell>
                            <TableCell className="text-right">
                                <Button asChild variant="outline" size="sm">
                                    <Link href="/dashboard/admin/content">Review</Link>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                </Table>
            ) : (
                <div className="text-center text-muted-foreground p-8">No pending submissions.</div>
            )}
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Submissions Over Time</CardTitle>
            <CardDescription>Monthly submissions over the past year.</CardDescription>
          </CardHeader>
          <CardContent>
            <SubmissionsOverTimeChart />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Content by Category</CardTitle>
             <CardDescription>Breakdown of submissions by research area.</CardDescription>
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

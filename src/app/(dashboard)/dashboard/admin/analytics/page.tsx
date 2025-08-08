
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SubmissionsOverTimeChart } from '@/components/charts/submissions-over-time-chart';
import { ContentByCategoryChart } from '@/components/charts/content-by-category-chart';
import { Users, FileText, Download, BarChart3, Activity, Loader2 } from 'lucide-react';
import { RepositoryGrowthChart } from '@/components/charts/repository-growth-chart';
import type { Submission } from '@/models/Submission';

export default function AnalyticsPage() {

    const [stats, setStats] = React.useState([
        { title: "Total Users", value: "0", icon: <Users className="w-6 h-6 text-muted-foreground" /> },
        { title: "Total Submissions", value: "0", icon: <FileText className="w-6 h-6 text-muted-foreground" /> },
        { title: "Total Downloads", value: "0", icon: <Download className="w-6 h-6 text-muted-foreground" /> },
    ]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                 const [usersRes, submissionsRes] = await Promise.all([
                    fetch('/api/users'),
                    fetch('/api/submissions'),
                ]);

                const usersData = await usersRes.json();
                const submissionsData = await submissionsRes.json();

                const totalUsers = usersData.users?.length || 0;
                const totalSubmissions = submissionsData.submissions?.length || 0;
                const totalDownloads = submissionsData.submissions?.reduce((sum: number, sub: Submission) => sum + (sub.downloads || 0), 0) || 0;
                
                setStats([
                    { title: "Total Users", value: totalUsers.toLocaleString(), icon: <Users className="w-6 h-6 text-muted-foreground" /> },
                    { title: "Total Submissions", value: totalSubmissions.toLocaleString(), icon: <FileText className="w-6 h-6 text-muted-foreground" /> },
                    { title: "Total Downloads", value: totalDownloads.toLocaleString(), icon: <Download className="w-6 h-6 text-muted-foreground" /> },
                ]);

            } catch (error) {
                console.error("Failed to fetch analytics data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Analytics</h1>
      
      <div className="grid gap-6 md:grid-cols-3">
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

       <div className="grid gap-6 lg:grid-cols-2">
         <Card>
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
        <Card>
            <CardHeader>
                <CardTitle>User Activity</CardTitle>
                <CardDescription>Breakdown of active vs. inactive users.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-full">
                    <Activity className="h-12 w-12 text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-semibold">Activity Chart Coming Soon</h3>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

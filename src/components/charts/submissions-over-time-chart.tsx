'use client';

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const data = [
  { month: 'Jan', submissions: 12 },
  { month: 'Feb', submissions: 19 },
  { month: 'Mar', submissions: 15 },
  { month: 'Apr', submissions: 25 },
  { month: 'May', submissions: 21 },
  { month: 'Jun', submissions: 32 },
  { month: 'Jul', submissions: 28 },
  { month: 'Aug', submissions: 35 },
  { month: 'Sep', submissions: 42 },
  { month: 'Oct', submissions: 38 },
  { month: 'Nov', submissions: 45 },
  { month: 'Dec', submissions: 52 },
];

const chartConfig = {
  submissions: {
    label: "Submissions",
    color: "hsl(var(--primary))",
  },
};

export function SubmissionsOverTimeChart() {
  return (
    <ChartContainer config={chartConfig} className="w-full h-[300px]">
      <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis 
            dataKey="month" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
        />
        <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
        />
        <Tooltip 
            content={<ChartTooltipContent />}
            cursorClassName="fill-muted"
        />
        <Line type="monotone" dataKey="submissions" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--primary))" }} />
      </LineChart>
    </ChartContainer>
  );
}

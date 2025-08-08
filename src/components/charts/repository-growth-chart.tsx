'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const data = [
  { name: 'Jan', new: 40 },
  { name: 'Feb', new: 30 },
  { name: 'Mar', new: 20 },
  { name: 'Apr', new: 27 },
  { name: 'May', new: 18 },
  { name: 'Jun', new: 23 },
  { name: 'Jul', new: 34 },
];

const chartConfig = {
    new: {
      label: "New Submissions",
      color: "hsl(var(--primary))",
    },
};

export function RepositoryGrowthChart() {
  return (
    <ChartContainer config={chartConfig} className="w-full h-[350px]">
      <BarChart data={data}>
        <XAxis
          dataKey="name"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}`}
        />
        <Tooltip
            content={<ChartTooltipContent />}
            cursorClassName="fill-muted"
        />
        <Bar dataKey="new" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

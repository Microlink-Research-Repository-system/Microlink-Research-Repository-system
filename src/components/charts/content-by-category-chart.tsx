'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const data = [
  { category: 'AI/ML', papers: 120 },
  { category: 'Cybersec', papers: 80 },
  { category: 'Robotics', papers: 50 },
  { category: 'Finance', papers: 95 },
  { category: 'Sustain.', papers: 65 },
  { category: 'Cognitive', papers: 40 },
];

const chartConfig = {
  papers: {
    label: "Papers",
    color: "hsl(var(--chart-2))",
  },
};

export function ContentByCategoryChart() {
  return (
    <ChartContainer config={chartConfig} className="w-full h-[300px]">
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis 
            type="category" 
            dataKey="category" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
        />
        <Tooltip 
            content={<ChartTooltipContent />}
            cursorClassName="fill-muted"
        />
        <Bar dataKey="papers" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

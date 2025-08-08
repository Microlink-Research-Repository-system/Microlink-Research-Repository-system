
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Palette } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';


const themeSettingsSchema = z.object({
  theme: z.enum(['teal', 'blue', 'rose', 'orange']),
});

const themes = [
    { name: 'teal', label: 'Default Teal', color: 'bg-primary' },
    { name: 'blue', label: 'Ocean Blue', color: 'bg-blue-500' },
    { name: 'rose', label: 'Vintage Rose', color: 'bg-rose-500' },
    { name: 'orange', label: 'Sunset Orange', color: 'bg-orange-500' },
];

const themeColors: { [key: string]: { [key: string]: string } } = {
  teal: {
    '--primary': '180 100% 25.1%',
    '--primary-foreground': '180 100% 95%',
    '--ring': '180 100% 25.1%',
  },
  blue: {
    '--primary': '217 91% 60%',
    '--primary-foreground': '210 40% 98%',
    '--ring': '217 91% 60%',
  },
  rose: {
    '--primary': '347 90% 61%',
    '--primary-foreground': '356 100% 97%',
    '--ring': '347 90% 61%',
  },
  orange: {
    '--primary': '25 95% 53%',
    '--primary-foreground': '60 93% 98%',
    '--ring': '25 95% 53%',
  },
};

export default function SettingsPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);

    const form = useForm<z.infer<typeof themeSettingsSchema>>({
        resolver: zodResolver(themeSettingsSchema),
        defaultValues: {
            theme: (typeof window !== 'undefined' ? localStorage.getItem('theme-color') : 'teal') as 'teal' || 'teal',
        },
    });

    const applyTheme = (themeName: string) => {
        const root = document.documentElement;
        const colors = themeColors[themeName];
        Object.entries(colors).forEach(([property, value]) => {
            root.style.setProperty(property, value);
        });
        localStorage.setItem('theme-color', themeName);
    }

    const onSubmit = (values: z.infer<typeof themeSettingsSchema>) => {
        setIsLoading(true);
        
        applyTheme(values.theme);
        
        // Simulate a save operation
        setTimeout(() => {
            toast({
                title: 'Theme Updated',
                description: `The application theme has been set to ${values.theme}.`,
            });
            setIsLoading(false);
        }, 500);
    }

    // Apply the saved theme on initial load
    React.useEffect(() => {
        const savedTheme = localStorage.getItem('theme-color');
        if (savedTheme && themes.some(t => t.name === savedTheme)) {
            applyTheme(savedTheme);
            form.setValue('theme', savedTheme as 'teal');
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">System Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette />
            Theme Configuration
          </CardTitle>
          <CardDescription>
            Customize the look and feel of the application for all users.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
                     <FormField
                        control={form.control}
                        name="theme"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Color Theme</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a theme" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {themes.map(theme => (
                                        <SelectItem key={theme.name} value={theme.name}>
                                            <div className="flex items-center gap-2">
                                                <div className={cn("w-4 h-4 rounded-full", theme.color)}></div>
                                                <span>{theme.label}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="flex justify-end">
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Apply Theme
                        </Button>
                    </div>
                </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}

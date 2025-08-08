

'use client';

import * as React from 'react';
import Link from 'next/link';
import { Briefcase, LayoutDashboard, LogOut, Search, User, UserPlus, Bot, BookOpen, Share2, BrainCircuit, ArrowRight, Menu, Twitter, Github, Linkedin, Download, FileText, Lightbulb, Users, MessageSquare, FlaskConical, Upload, Folder, Laptop2, Cpu, Calculator, Server, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { RepositoryItem } from '@/components/repository-item';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/context/auth-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ModeToggle } from '@/components/mode-toggle';
import type { Submission } from '@/models/Submission';
import { Loader2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { repositoryItems } from '@/lib/mock-data';
import { useRouter } from 'next/navigation';

const categories = [
    { name: 'Computer Science', description: "Algorithms, AI, Machine Learning, and Software Engineering", icon: <Laptop2 className="w-8 h-8 md:w-10 md:h-10 text-primary" />, keywords: ['AI', 'Machine Learning', 'Software Engineering'] },
    { name: 'Computer Engineering', description: "Hardware systems, embedded systems, and computer architecture", icon: <Cpu className="w-8 h-8 md:w-10 md:h-10 text-primary" />, keywords: ['Hardware', 'Embedded Systems'] },
    { name: 'Accounting & Financial', description: "Financial analysis, auditing, taxation, and corporate finance", icon: <Calculator className="w-8 h-8 md:w-10 md:h-10 text-primary" />, keywords: ['Accounting', 'Finance'] },
    { name: 'Information Technology', description: "Networking, databases, cloud computing, and IT management", icon: <Server className="w-8 h-8 md:w-10 md:h-10 text-primary" />, keywords: ['Networking', 'Databases', 'Cloud Computing'] },
]

const features = [
    { title: 'Centralized Repository', description: 'Access a vast collection of research papers and articles from a single, organized hub.', icon: <BookOpen className="w-8 h-8 md:w-10 md:h-10 text-primary" /> },
    { title: 'AI-Powered Assistance', description: 'Leverage our AI assistant to get summaries, find relevant papers, and answer your research questions.', icon: <Bot className="w-8 h-8 md:w-10 md:h-10 text-primary" /> },
    { title: 'Seamless Submissions', description: 'Authors can easily upload their work, which undergoes a streamlined review process by administrators.', icon: <Upload className="w-8 h-8 md:w-10 md:h-10 text-primary" /> },
]

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '#explore', label: 'Research' },
  { href: '/about', label: 'About' },
  { href: '/ai-assistant', label: 'AI Assistant' },
];

const assistantFeatures = [
    {
        title: "Intelligent Search",
        description: "Find relevant papers with natural language queries.",
        icon: <Search className="w-6 h-6 text-primary" />
    },
    {
        title: "Paper Summarization",
        description: "Get concise summaries of complex research papers.",
        icon: <FileText className="w-6 h-6 text-primary" />
    },
    {
        title: "Research Insights",
        description: "Discover connections between papers and research areas.",
        icon: <Lightbulb className="w-6 h-6 text-primary" />
    },
    {
        title: "Collaboration Tools",
        description: "Connect with researchers working on similar topics.",
        icon: <Users className="w-6 h-6 text-primary" />
    }
]

export default function Home() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [items, setItems] = React.useState<Submission[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchItems = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/submissions?status=approved');
        if (!response.ok) { throw new Error('Failed to fetch repository items'); }
        const data = await response.json();
        if (data.submissions && data.submissions.length > 0) {
            setItems(data.submissions);
        } else {
            // If no submissions are returned, use the mock data as a fallback
            setItems(repositoryItems);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
        setItems(repositoryItems); // Fallback to mock data on error
      } finally {
        setIsLoading(false);
      }
    };
    fetchItems();
  }, []);
  
  const handleCategorySelect = (category: string | null) => {
    if (category) {
      router.push(`/search?category=${encodeURIComponent(category)}`);
    } else {
      setSelectedCategory(null);
    }
  }

  const filteredItems = items.filter(
    (item) => {
        const matchesSearch =
            item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.keywords.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
            
        const matchesCategory = selectedCategory 
            ? item.keywords.some(keyword => 
                categories.find(c => c.name === selectedCategory)?.keywords.some(catKeyword => catKeyword.toLowerCase() === keyword.toLowerCase())
              )
            : true;

        return matchesSearch && matchesCategory;
    }
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
        router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };
  
  const renderRepositoryContent = (contentItems: Submission[], emptyMessage: string) => {
    if (isLoading) {
      return (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
             <Card key={i} className="flex flex-col h-full animate-pulse">
              <div className="relative w-full h-48 bg-muted"></div>
              <CardHeader className='pb-3'>
                <div className="h-5 w-3/4 bg-muted rounded"></div>
                <div className="h-4 w-1/2 bg-muted rounded mt-2"></div>
              </CardHeader>
              <CardContent className="flex-grow space-y-3 pb-4">
                 <div className="h-4 w-full bg-muted rounded"></div>
                 <div className="h-4 w-1/4 bg-muted rounded"></div>
              </CardContent>
              <CardFooter className="flex justify-between w-full mt-auto border-t p-4">
                <div className="h-8 w-24 bg-muted rounded"></div>
                <div className="h-8 w-8 bg-muted rounded-full"></div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )
    }

    if (error) {
        return <p className="text-center text-destructive col-span-full">{error}</p>
    }

    if (contentItems.length === 0) {
        return <p className="text-center text-muted-foreground col-span-full">{emptyMessage}</p>
    }

    return (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 animate-fade-in">
          {contentItems.slice(0, 3).map((item) => ( // Show only first 3 featured items
            <RepositoryItem key={item._id} item={item} />
          ))}
        </div>
    )
  }

  return (
    <>
      <section className="w-full py-12 md:py-24 lg:py-32 bg-primary/5">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-6 text-center animate-fade-in">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none font-headline text-primary animate-bounce-slow">
              Discover, Share, and Collaborate on Cutting-Edge Research
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
              Microlink IT College's premier research repository connecting students, departments, and industry professionals.
            </p>
            <div className="w-full max-w-2xl flex flex-col items-center space-y-4">
                <form className="flex w-full max-w-lg items-center space-x-2" onSubmit={handleSearchSubmit}>
                  <Input
                      type="search"
                      placeholder="Search research papers, authors, or topics..."
                      className="w-full pl-4 pr-4 py-3 rounded-full text-base flex-1"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Button type="submit">Search</Button>
              </form>
                <Button size="lg" variant="outline" asChild className="bg-background/50">
                  <Link href="#explore">
                      <Download className="mr-2 h-5 w-5" />
                      Download Resources
                  </Link>
                </Button>
            </div>
          </div>
        </div>
      </section>
      
      <section id="categories" className="w-full py-12 md:py-24">
          <div className="container px-4 md:px-6 animate-fade-in">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline flex items-center justify-center gap-3">
                      <Folder className="w-8 h-8 md:w-10 md:h-10 text-primary" />
                      Research Categories
                  </h2>
                  <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Browse through our specialized research categories to find papers relevant to your field of interest.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {categories.map(category => (
                      <Card 
                          key={category.name} 
                          className="text-center p-6 flex flex-col items-center justify-between gap-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
                          onClick={() => handleCategorySelect(category.name)}
                      >
                          <CardHeader className="p-0 items-center">
                              <div className="p-4 bg-primary/10 rounded-lg mb-4">
                                {category.icon}
                              </div>
                              <CardTitle className="text-lg">{category.name}</CardTitle>
                          </CardHeader>
                          <CardContent className="p-0 flex-grow">
                              <p className="text-muted-foreground text-sm">{category.description}</p>
                          </CardContent>
                            <Button variant="outline" className="w-full mt-auto">
                              Browse Research
                            </Button>
                      </Card>
                  ))}
              </div>
          </div>
      </section>
      
      <Separator />

      <section id="explore" className="w-full py-12 md:py-24 lg:py-32 bg-primary/5">
        <div className="container px-4 md:px-6">
          <div className='text-center sm:text-left sm:flex items-center justify-between mb-8'>
            <div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline flex items-center justify-center sm:justify-start gap-3">
                <FlaskConical className='w-8 h-8 md:w-10 md:h-10 text-primary' />
                Featured Research Papers
              </h2>
              <p className='text-muted-foreground mt-2'>Explore the most downloaded and cited research papers from our community</p>
            </div>
            <Button asChild variant='link' className="mt-4 sm:mt-0">
                <Link href="/search">View All Research</Link>
            </Button>
          </div>
          {renderRepositoryContent(items, "No featured items available.")}
        </div>
      </section>

      <Separator />
      
      <section id="features" className="w-full py-12 md:py-24">
          <div className="container px-4 md:px-6 animate-fade-in">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline mb-12 text-center">Platform Features</h2>
                <div className="grid md:grid-cols-3 gap-8">
                  {features.map((feature, index) => (
                      <Card key={index} className="text-center p-6 flex flex-col items-center gap-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 border-transparent hover:border-primary">
                          <CardHeader className="p-0 items-center">
                              <div className="p-4 bg-primary/10 rounded-full mb-4">
                                {feature.icon}
                              </div>
                              <CardTitle>{feature.title}</CardTitle>
                          </CardHeader>
                          <CardContent className="p-0">
                              <p className="text-muted-foreground">{feature.description}</p>
                          </CardContent>
                      </Card>
                  ))}
                </div>
          </div>
      </section>
      
      <Separator />
      
      <section id="translation" className="w-full py-12 md:py-24">
        <div className="container px-4 md:px-6 text-center">
             <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline flex items-center justify-center gap-3 mb-4">
                <Languages className="w-8 h-8 md:w-10 md:h-10 text-primary" />
                Translate Our Content
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                To make our research accessible to everyone, we provide Google Translate. Select your preferred language from the dropdown below.
            </p>
            <div id="google_translate_element" className="inline-block"></div>
        </div>
      </section>

      <section id="ai-assistant" className="w-full py-12 md:py-24 lg:py-32 bg-primary/5">
          <div className="container px-4 md:px-6 animate-fade-in">
              <div className="bg-background/80 rounded-2xl shadow-xl p-8 md:p-12 backdrop-blur-sm border border-border/20">
                  <div className="grid md:grid-cols-2 gap-12 items-center">
                      <div className="space-y-6">
                          <div className="flex items-center gap-4">
                              <Bot className="w-8 h-8 md:w-10 md:h-10 text-primary" />
                              <h2 className="text-3xl font-bold tracking-tight font-headline">AI Research Assistant</h2>
                          </div>
                          <p className="text-muted-foreground md:text-lg">
                              Powered by Google Gemini, our AI assistant helps you navigate research, summarize papers, and answer complex questions in real-time.
                          </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                              {assistantFeatures.map((feature) => (
                                  <div key={feature.title} className="flex items-start gap-3">
                                      <div className="p-2 bg-primary/10 rounded-full">{feature.icon}</div>
                                      <div>
                                          <h4 className="font-semibold">{feature.title}</h4>
                                          <p className="text-sm text-muted-foreground">{feature.description}</p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                          <Button asChild size="lg" className="mt-4">
                              <Link href="/ai-assistant">
                                  <MessageSquare className="mr-2 h-5 w-5" />
                                  Start Chat with AI Assistant
                              </Link>
                          </Button>
                      </div>
                      <div className="hidden md:flex items-center justify-center">
                            <div className="relative w-56 h-56 md:w-64 md:h-64">
                              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-full blur-2xl"></div>
                              <div className="relative flex items-center justify-center w-full h-full bg-gradient-to-br from-primary/80 to-accent/80 rounded-full shadow-lg">
                                  <Bot className="w-28 h-28 md:w-32 md:h-32 text-white" />
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      <footer className="bg-background border-t">
        <div className="container py-12">
            <div className="grid gap-8 md:grid-cols-4">
                <div className="flex flex-col gap-2">
                    <Link href="/" className="flex items-center gap-2 mb-2">
                        <Briefcase className="h-8 w-8 text-primary" />
                        <span className="font-bold font-headline text-xl">Microlink Hub</span>
                    </Link>
                    <p className="text-muted-foreground text-sm">A modern research repository system.</p>
                </div>
                <div>
                    <h4 className="font-semibold mb-3">Quick Links</h4>
                    <ul className="space-y-2">
                        {navLinks.map(link => (
                            <li key={link.label}>
                                <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold mb-3">Legal</h4>
                    <ul className="space-y-2">
                       <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
                       <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold mb-3">Connect</h4>
                    <div className="flex gap-4">
                        <Link href="#"><Twitter className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" /></Link>
                        <Link href="#"><Github className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" /></Link>
                        <Link href="#"><Linkedin className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" /></Link>
                    </div>
                </div>
            </div>
            <Separator className="my-8" />
            <div className="text-center text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} Microlink Repository Hub. All Rights Reserved.
            </div>
        </div>
      </footer>
    </>
  );
}



'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, LayoutDashboard, LogOut, Search, User, UserPlus, Bot, BookOpen, Share2, BrainCircuit, ArrowRight, Menu, Twitter, Github, Linkedin, Download, FileText, Lightbulb, Users, MessageSquare, FlaskConical, Upload, Folder, Laptop2, Cpu, Calculator, Server, Star, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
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

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/#explore', label: 'Research' },
  { href: '/about', label: 'About' },
  { href: '/ai-assistant', label: 'AI Assistant' },
];

export function AppHeader() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  
  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    return names.map(n => n[0]).join('').toUpperCase();
  }

  const isHomePage = pathname === '/';
  const isAiAssistantPage = pathname === '/ai-assistant';
  
  const getVariant = (path: string) => {
    if (pathname === path) return 'secondary';
    return 'ghost';
  }

  // Don't render the header on dashboard pages
  if (pathname.startsWith('/dashboard')) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2 mr-6">
            <Briefcase className="h-8 w-8 text-primary" />
            <div className='flex flex-col'>
                <span className="font-bold font-headline text-lg leading-tight">Microlink IT College</span>
                <span className="text-xs text-muted-foreground leading-tight">Research Repository</span>
            </div>
          </Link>
        </div>
        <nav className="hidden md:flex flex-1 items-center justify-center gap-1 text-sm font-medium">
            {navLinks.map(link => (
              <Button key={link.label} variant={getVariant(link.href)} asChild className="h-8">
                  <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
              </Button>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2 md:w-[200px]">
          <ModeToggle />
          {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={`https://avatar.vercel.sh/${user.idNumber}.png`} alt={user.fullName} />
                      <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.fullName}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.idNumber}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                    {user.role !== 'user' && (
                      <DropdownMenuItem asChild>
                          <Link href={`/dashboard/${user.role}`}>
                              <LayoutDashboard className="mr-2 h-4 w-4" />
                              <span>Dashboard</span>
                          </Link>
                      </DropdownMenuItem>
                  )}
                   <DropdownMenuItem asChild>
                        <Link href="/my-reviews">
                            <Star className="mr-2 h-4 w-4" />
                            <span>My Reviews</span>
                        </Link>
                    </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          ) : (
              <div className="hidden md:flex items-center gap-2">
                  <Button variant="ghost" asChild size="sm">
                      <Link href="/login">Login</Link>
                  </Button>
                   <Button asChild size="sm">
                      <Link href="/signup">Sign Up</Link>
                  </Button>
              </div>
          )}
            <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="grid gap-6 text-lg font-medium mt-8">
                {navLinks.map(link => (
                  <SheetClose key={link.label} asChild>
                    <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">{link.label}</Link>
                  </SheetClose>
                ))}
              </nav>
                {!user && (
                <div className="mt-6">
                  <Separator />
                  <div className="flex flex-col gap-4 mt-6">
                      <SheetClose asChild>
                      <Button variant="outline" asChild>
                          <Link href="/login">
                              <User className="mr-2 h-4 w-4" />
                              Login
                          </Link>
                      </Button>
                      </SheetClose>
                      <SheetClose asChild>
                      <Button asChild>
                          <Link href="/signup">
                              <UserPlus className="mr-2 h-4 w-4" />
                              Sign Up
                          </Link>
                      </Button>
                      </SheetClose>
                  </div>
                </div>
                )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}


'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Users,
  Book,
  Upload,
  Settings,
  Star,
  FileText,
  LogOut,
  UserCircle,
  LayoutDashboard,
  PanelLeft,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from './ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"

const adminNav = [
  { name: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
  { name: 'User Management', href: '/dashboard/admin/users', icon: Users },
  { name: 'Content Management', href: '/dashboard/admin/content', icon: Book },
  { name: 'Analytics', href: '/dashboard/admin/analytics', icon: BarChart3 },
  { name: 'My Profile', href: '/dashboard/admin/profile', icon: UserCircle },
  { name: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
];

const authorNav = [
  { name: 'Dashboard', href: '/dashboard/author', icon: LayoutDashboard },
  { name: 'My Publications', href: '/dashboard/author/submissions', icon: FileText },
  { name: 'Upload New', href: '/dashboard/author/upload', icon: Upload },
  { name: 'Reviews', href: '/dashboard/author/reviews', icon: Star },
  { name: 'My Profile', href: '/dashboard/author/profile', icon: UserCircle },
  { name: 'Settings', href: '/dashboard/author/settings', icon: Settings },
];


function NavContent({ navItems }: { navItems: { name: string; href: string; icon: React.ElementType }[] }) {
    const pathname = usePathname();
    const isActive = (href: string) => {
        if (href === '/dashboard/admin' || href === '/dashboard/author') {
            return pathname === href;
        }
        return pathname.startsWith(href);
    }
    
    return (
        <nav className="grid items-start px-4 text-sm font-medium">
            {navItems.map((item) => (
                <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${
                    isActive(item.href) ? 'bg-muted !text-primary' : ''
                }`}
                >
                <item.icon className="h-4 w-4" />
                {item.name}
                </Link>
            ))}
        </nav>
    );
}

export function AppSidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const getNavItems = () => {
    if (!user || user.role === 'user') return [];
    switch (user?.role) {
      case 'admin':
        return adminNav;
      case 'author':
        return authorNav;
      default:
        return [];
    }
  };

  const navItems = getNavItems();
  
  const getInitials = (name: string) => {
    if (!name) return '';
    const names = name.split(' ');
    return names.map(n => n[0]).join('').toUpperCase();
  }

  if (!user || user.role === 'user' || navItems.length === 0) return null;

  const sidebarContent = (
     <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-[60px] items-center border-b px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
                <Briefcase className="h-6 w-6 text-primary" />
                <span className="">Microlink Hub</span>
            </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
            <NavContent navItems={navItems} />
        </div>
        <div className="mt-auto p-4 border-t">
            <div className='flex items-center gap-3 mb-4'>
                <Avatar className="h-10 w-10">
                    <AvatarImage src={`https://avatar.vercel.sh/${user.idNumber}.png`} alt={user.fullName} />
                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col overflow-hidden">
                    <p className="font-medium text-sm truncate">{user.fullName}</p>
                    <p className="text-xs text-muted-foreground capitalize truncate">{user.role}</p>
                </div>
            </div>
            <Button variant="ghost" className="w-full justify-start gap-2" onClick={logout}>
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
            </Button>
        </div>
    </div>
  )

  return (
    <>
      {/* Mobile Sidebar */}
       <div className='md:hidden'>
        <Sheet>
            <SheetTrigger asChild>
            <Button size="icon" variant="outline" className="md:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
            </Button>
            </SheetTrigger>
            <SheetContent side="left" className="sm:max-w-xs p-0">
                {sidebarContent}
            </SheetContent>
        </Sheet>
       </div>


      {/* Desktop Sidebar */}
      <div className="hidden border-r bg-background md:fixed md:inset-y-0 md:left-0 md:z-10 md:w-64 md:flex">
        {sidebarContent}
      </div>
    </>
  );
}

import React, { useState } from 'react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { LogOut, User, Users, DollarSign, Clock, BarChart3, Settings, Menu } from 'lucide-react';
import { User as UserType } from '../App';

interface LayoutProps {
  currentUser: UserType;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
  currentPage: string;
}

export default function Layout({ currentUser, onNavigate, onLogout, children, currentPage }: LayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'expenses', label: 'All Expenses', icon: DollarSign },
    { id: 'pending', label: 'Pending Approval', icon: Clock },
    { id: 'analysis', label: 'Analysis', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'rules', label: 'Approval Rules', icon: Settings },
  ];

  const NavigationItems = ({ onItemClick }: { onItemClick?: () => void }) => (
    <ul className="space-y-2">
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentPage === item.id;
        
        return (
          <li key={item.id}>
            <button
              onClick={() => {
                onNavigate(item.id);
                onItemClick?.();
              }}
              className={`w-full flex items-center space-x-3 px-3 py-3 rounded-md text-left transition-colors ${
                isActive 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm">{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex items-center justify-between px-4 md:px-6 py-4">
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Mobile Menu Button */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <div className="p-4 border-b">
                  <h2 className="text-lg">Navigation</h2>
                </div>
                <nav className="p-4">
                  <NavigationItems onItemClick={() => setIsMobileMenuOpen(false)} />
                </nav>
              </SheetContent>
            </Sheet>

            <h1 className="text-lg md:text-2xl text-foreground">Expense Manager</h1>
            <span className="hidden lg:block text-sm text-muted-foreground">
              Powered by Odoo X Amalthea Hackathon IIT Gandhinagar 2025
            </span>
          </div>
          
          <div className="flex items-center space-x-2 md:space-x-4">
            <span className="text-sm text-foreground hidden sm:block">{currentUser.name}</span>
            <span className="text-sm text-foreground sm:hidden">{currentUser.name.split(' ')[0]}</span>
            <Button variant="ghost" size="sm" onClick={onLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 bg-card border-r border-border min-h-[calc(100vh-73px)]">
          <nav className="p-4">
            <NavigationItems />
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
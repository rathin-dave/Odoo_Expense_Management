import React, { useState, useEffect } from 'react';
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import SignupScreen from './components/SignupScreen';
import AdminDashboard from './components/AdminDashboard';
import UserManagement from './components/UserManagement';
import AllExpenses from './components/AllExpenses';
import PendingApproval from './components/PendingApproval';
import Analysis from './components/Analysis';
import Profile from './components/Profile';
import ApprovalRules from './components/ApprovalRules';
import ManagerDashboard from './components/ManagerDashboard';
import ManagerExpenses from './components/ManagerExpenses';
import ManagerPendingApproval from './components/ManagerPendingApproval';
import EmployeeDashboard from './components/EmployeeDashboard';
import EmployeeExpenses from './components/EmployeeExpenses';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee' | 'CFO';
  country: string;
  currency: string;
  managerId?: string;
}

export interface Expense {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  amount: number;
  currency: string;
  description: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  approvals: number;
  requiredApprovals: number;
}

export interface ApprovalRule {
  id: string;
  name: string;
  type: 'percentage' | 'specific' | 'hybrid';
  enabled: boolean;
  config: {
    percentage?: number;
    specificApprover?: string;
    hybridPercentage?: number;
    hybridSpecificApprover?: string;
  };
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'login' | 'signup' | 'dashboard' | 'users' | 'expenses' | 'pending' | 'analysis' | 'profile' | 'rules'>('splash');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
      country: 'United States',
      currency: 'USD'
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'manager',
      country: 'India',
      currency: 'INR'
    },
    {
      id: '3',
      name: 'Bob Wilson',
      email: 'bob@example.com',
      role: 'employee',
      country: 'United Kingdom',
      currency: 'GBP',
      managerId: '2'
    }
  ]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [approvalRules, setApprovalRules] = useState<ApprovalRule[]>([
    {
      id: '1',
      name: 'Percentage Rule',
      type: 'percentage',
      enabled: true,
      config: { percentage: 60 }
    },
    {
      id: '2',
      name: 'CFO Override',
      type: 'specific',
      enabled: true,
      config: { specificApprover: 'CFO' }
    },
    {
      id: '3',
      name: 'Hybrid Rule',
      type: 'hybrid',
      enabled: false,
      config: { hybridPercentage: 60, hybridSpecificApprover: 'CFO' }
    }
  ]);

  useEffect(() => {
    // Simulate splash screen loading
    const timer = setTimeout(() => {
      setCurrentScreen('login');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // Initialize demo data
  useEffect(() => {
    setExpenses([
      {
        id: '1',
        userId: '1',
        userName: 'Admin User',
        userRole: 'admin',
        amount: 500,
        currency: 'USD',
        description: 'Office supplies',
        date: '2025-01-15',
        status: 'approved',
        approvals: 2,
        requiredApprovals: 2
      },
      {
        id: '2',
        userId: '3',
        userName: 'Bob Wilson',
        userRole: 'employee',
        amount: 1200,
        currency: 'GBP',
        description: 'Business travel',
        date: '2025-01-10',
        status: 'pending',
        approvals: 1,
        requiredApprovals: 2
      },
      {
        id: '3',
        userId: '2',
        userName: 'Jane Smith',
        userRole: 'manager',
        amount: 800,
        currency: 'INR',
        description: 'Client meeting expenses',
        date: '2025-01-12',
        status: 'approved',
        approvals: 2,
        requiredApprovals: 2
      }
    ]);
  }, []);

  const handleLogin = (email: string, password: string, role: string) => {
    // Set user based on API response role
    const userRole = role as 'admin' | 'manager' | 'employee' | 'CFO';
    
    // Find existing user or create a new user object with the role from API
    let user = users.find(u => u.email === email);
    
    if (!user) {
      // Create a new user if not found
      user = {
        id: Date.now().toString(),
        name: email.split('@')[0], // Use part of email as name
        email: email,
        role: userRole,
        country: 'United States',
        currency: 'USD'
      };
      setUsers(prev => [...prev, user!]);
    }
    
    setCurrentUser({...user, role: userRole}); // Update with role from API
    setCurrentScreen('dashboard');
  };

  const handleSignup = (userData: Omit<User, 'id'>) => {
    // Add new user to users list
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentScreen('login');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentScreen('login');
  };

  const handleNavigation = (screen: typeof currentScreen) => {
    setCurrentScreen(screen);
  };

  if (currentScreen === 'splash') {
    return <SplashScreen />;
  }

  if (currentScreen === 'login') {
    return (
      <LoginScreen 
        onLogin={handleLogin} 
        onNavigateToSignup={() => setCurrentScreen('signup')} 
      />
    );
  }

  if (currentScreen === 'signup') {
    return (
      <SignupScreen 
        onSignup={handleSignup} 
        onNavigateToLogin={() => setCurrentScreen('login')} 
      />
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} onNavigateToSignup={() => setCurrentScreen('signup')} />;
  }

  const commonProps = {
    currentUser,
    onNavigate: handleNavigation,
    onLogout: handleLogout
  };

  // Role-based routing
  if (currentUser.role === 'admin') {
    switch (currentScreen) {
      case 'dashboard':
        return <AdminDashboard {...commonProps} users={users} expenses={expenses} />;
      case 'users':
        return <UserManagement {...commonProps} users={users} setUsers={setUsers} />;
      case 'expenses':
        return <AllExpenses {...commonProps} expenses={expenses} setExpenses={setExpenses} />;
      case 'pending':
        return <PendingApproval {...commonProps} expenses={expenses} setExpenses={setExpenses} />;
      case 'analysis':
        return <Analysis {...commonProps} expenses={expenses} />;
      case 'profile':
        return <Profile {...commonProps} currentUser={currentUser} setCurrentUser={setCurrentUser} />;
      case 'rules':
        return <ApprovalRules {...commonProps} rules={approvalRules} setRules={setApprovalRules} />;
      default:
        return <AdminDashboard {...commonProps} users={users} expenses={expenses} />;
    }
  } else if (currentUser.role === 'manager') {
    switch (currentScreen) {
      case 'dashboard':
        return <ManagerDashboard {...commonProps} users={users} expenses={expenses} />;
      case 'expenses':
        return <ManagerExpenses {...commonProps} expenses={expenses} setExpenses={setExpenses} users={users} />;
      case 'pending':
        return <ManagerPendingApproval {...commonProps} expenses={expenses} setExpenses={setExpenses} />;
      case 'profile':
        return <Profile {...commonProps} currentUser={currentUser} setCurrentUser={setCurrentUser} />;
      default:
        return <ManagerDashboard {...commonProps} users={users} expenses={expenses} />;
    }
  } else if (currentUser.role === 'CFO') {
    switch (currentScreen) {
      case 'dashboard':
        return <AdminDashboard {...commonProps} users={users} expenses={expenses} />;
      case 'expenses':
        return <AllExpenses {...commonProps} expenses={expenses} setExpenses={setExpenses} />;
      case 'pending':
        return <PendingApproval {...commonProps} expenses={expenses} setExpenses={setExpenses} />;
      case 'analysis':
        return <Analysis {...commonProps} expenses={expenses} />;
      case 'profile':
        return <Profile {...commonProps} currentUser={currentUser} setCurrentUser={setCurrentUser} />;
      default:
        return <AdminDashboard {...commonProps} users={users} expenses={expenses} />;
    }
  } else if (currentUser.role === 'employee') {
    switch (currentScreen) {
      case 'dashboard':
        return <EmployeeDashboard {...commonProps} expenses={expenses} />;
      case 'expenses':
        return <EmployeeExpenses {...commonProps} expenses={expenses} setExpenses={setExpenses} />;
      case 'profile':
        return <Profile {...commonProps} currentUser={currentUser} setCurrentUser={setCurrentUser} />;
      default:
        return <EmployeeDashboard {...commonProps} expenses={expenses} />;
    }
  }

  // Fallback
  return <AdminDashboard {...commonProps} users={users} expenses={expenses} />;
}
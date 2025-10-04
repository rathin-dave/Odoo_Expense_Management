import React from 'react';
import Layout from './Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Expense } from '../App';
import { Users, DollarSign, Clock, TrendingUp } from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  users: User[];
  expenses: Expense[];
}

export default function AdminDashboard({ currentUser, onNavigate, onLogout, users, expenses }: AdminDashboardProps) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const thisMonthExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  });

  const totalThisMonth = thisMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const pendingExpenses = expenses.filter(expense => expense.status === 'pending');
  const totalUsers = users.length;

  const recentActivities = [
    { id: '1', action: 'New expense submitted', user: 'Bob Wilson', amount: 1200, time: '2 hours ago' },
    { id: '2', action: 'Expense approved', user: 'Jane Smith', amount: 500, time: '4 hours ago' },
    { id: '3', action: 'New user registered', user: 'Alice Johnson', amount: null, time: '1 day ago' },
    { id: '4', action: 'Expense rejected', user: 'Mike Brown', amount: 800, time: '2 days ago' },
  ];

  return (
    <Layout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="dashboard">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your expense management system</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Expenses This Month</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{totalThisMonth.toLocaleString()} {currentUser.currency}</div>
              <p className="text-xs text-muted-foreground">
                {thisMonthExpenses.length} transactions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Pending Approvals</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{pendingExpenses.length}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting your review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Active system users
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-border last:border-0 space-y-1 sm:space-y-0">
                  <div className="flex-1">
                    <p className="text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">by {activity.user}</p>
                  </div>
                  <div className="flex items-center space-x-2 text-sm sm:text-base">
                    {activity.amount && (
                      <Badge variant="outline">
                        {activity.amount.toLocaleString()} {currentUser.currency}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => onNavigate('pending')}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Review Pending Expenses</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {pendingExpenses.length} expenses waiting for approval
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => onNavigate('users')}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Manage Users</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Add, edit, or remove system users
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
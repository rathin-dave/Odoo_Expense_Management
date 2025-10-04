import React from 'react';
import ManagerLayout from './ManagerLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Expense } from '../App';
import { Users, DollarSign, Clock, TrendingUp } from 'lucide-react';

interface ManagerDashboardProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  users: User[];
  expenses: Expense[];
}

export default function ManagerDashboard({ currentUser, onNavigate, onLogout, users, expenses }: ManagerDashboardProps) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  // Get expenses that need this manager's approval or were approved by this manager
  const managedUsers = users.filter(user => user.managerId === currentUser.id);
  const relevantExpenses = expenses.filter(expense => 
    expense.userId === currentUser.id || // Manager's own expenses
    managedUsers.some(user => user.id === expense.userId) // Managed user expenses
  );

  const pendingApprovals = relevantExpenses.filter(expense => expense.status === 'pending');
  
  const thisMonthApproved = relevantExpenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && 
           expenseDate.getFullYear() === currentYear && 
           expense.status === 'approved';
  });

  const recentActivities = [
    { id: '1', action: 'Expense approved', user: 'Bob Wilson', amount: 1200, time: '2 hours ago' },
    { id: '2', action: 'New expense submitted', user: 'Alice Johnson', amount: 750, time: '4 hours ago' },
    { id: '3', action: 'Expense approved', user: 'Mike Brown', amount: 500, time: '1 day ago' },
    { id: '4', action: 'New team member added', user: 'Sarah Davis', amount: null, time: '2 days ago' },
  ];

  return (
    <ManagerLayout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="dashboard">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Manager Dashboard</h1>
          <p className="text-muted-foreground">Overview of your team's expense management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Pending Approvals</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{pendingApprovals.length}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting your review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Approved This Month</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{thisMonthApproved.length}</div>
              <p className="text-xs text-muted-foreground">
                {thisMonthApproved.reduce((sum, expense) => sum + expense.amount, 0).toLocaleString()} {currentUser.currency}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Team Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{managedUsers.length}</div>
              <p className="text-xs text-muted-foreground">
                Under your management
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions in your team</CardDescription>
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
                {pendingApprovals.length} expenses waiting for your approval
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => onNavigate('expenses')}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Manage Expenses</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                View and manage team expenses
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ManagerLayout>
  );
}
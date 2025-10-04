import React from 'react';
import EmployeeLayout from './EmployeeLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Expense } from '../App';
import { DollarSign, Clock, CheckCircle, FileText } from 'lucide-react';

interface EmployeeDashboardProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  expenses: Expense[];
}

export default function EmployeeDashboard({ currentUser, onNavigate, onLogout, expenses }: EmployeeDashboardProps) {
  // Get only this employee's expenses
  const myExpenses = expenses.filter(expense => expense.userId === currentUser.id);
  
  const totalRequests = myExpenses.length;
  const approvedExpenses = myExpenses.filter(expense => expense.status === 'approved');
  const pendingExpenses = myExpenses.filter(expense => expense.status === 'pending');
  const rejectedExpenses = myExpenses.filter(expense => expense.status === 'rejected');

  const totalApprovedAmount = approvedExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalPendingAmount = pendingExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const recentExpenses = myExpenses
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'rejected': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <EmployeeLayout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="dashboard">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Employee Dashboard</h1>
          <p className="text-muted-foreground">Track your expense requests and approvals</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Requests</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{totalRequests}</div>
              <p className="text-xs text-muted-foreground">
                All time submissions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{approvedExpenses.length}</div>
              <p className="text-xs text-muted-foreground">
                {totalApprovedAmount.toLocaleString()} {currentUser.currency}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{pendingExpenses.length}</div>
              <p className="text-xs text-muted-foreground">
                {totalPendingAmount.toLocaleString()} {currentUser.currency}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Approval Rate</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {totalRequests > 0 ? Math.round((approvedExpenses.length / totalRequests) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Success rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Expenses */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Expense Requests</CardTitle>
            <CardDescription>Your latest expense submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentExpenses.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg mb-2">No Expenses Yet</h3>
                <p className="text-muted-foreground">
                  Start by submitting your first expense request
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentExpenses.map((expense) => (
                  <div key={expense.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-border last:border-0 space-y-1 sm:space-y-0">
                    <div className="flex-1">
                      <p className="text-sm">{expense.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2 text-sm sm:text-base">
                      <span className="text-sm">
                        {expense.amount.toLocaleString()} {expense.currency}
                      </span>
                      <Badge variant={getStatusBadgeVariant(expense.status)}>
                        {expense.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => onNavigate('expenses')}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Submit New Expense</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Create a new expense request for approval
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:bg-accent transition-colors" onClick={() => onNavigate('expenses')}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>View All Expenses</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Review all your submitted expenses
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </EmployeeLayout>
  );
}
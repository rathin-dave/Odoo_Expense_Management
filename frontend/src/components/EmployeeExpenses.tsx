import React, { useState } from 'react';
import EmployeeLayout from './EmployeeLayout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Expense } from '../App';
import { Plus } from 'lucide-react';

interface EmployeeExpensesProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
}

export default function EmployeeExpenses({ currentUser, onNavigate, onLogout, expenses, setExpenses }: EmployeeExpensesProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Get only this employee's expenses
  const myExpenses = expenses.filter(expense => expense.userId === currentUser.id);

  const handleAddExpense = () => {
    const expense: Expense = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      amount: parseFloat(newExpense.amount),
      currency: currentUser.currency,
      description: newExpense.description,
      date: newExpense.date,
      status: 'pending',
      approvals: 0,
      requiredApprovals: 2
    };

    setExpenses(prev => [...prev, expense]);
    setNewExpense({
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    });
    setIsDialogOpen(false);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'rejected': return 'destructive';
      default: return 'outline';
    }
  };

  const totalAmount = myExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const approvedAmount = myExpenses
    .filter(expense => expense.status === 'approved')
    .reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <EmployeeLayout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="expenses">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl mb-2">My Expenses</h1>
            <p className="text-muted-foreground">View and manage your expense requests</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Request Expense Approval
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Expense Approval</DialogTitle>
                <DialogDescription>Submit a new expense for manager approval</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount ({currentUser.currency})</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                    placeholder="Enter amount"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter expense description (e.g., Business travel, Office supplies)"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>

                <Button onClick={handleAddExpense} className="w-full">
                  Submit for Approval
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Submitted</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{totalAmount.toLocaleString()} {currentUser.currency}</div>
              <p className="text-xs text-muted-foreground">
                {myExpenses.length} requests
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Approved Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{approvedAmount.toLocaleString()} {currentUser.currency}</div>
              <p className="text-xs text-muted-foreground">
                Successfully approved
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Pending Review</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {myExpenses.filter(expense => expense.status === 'pending').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Awaiting approval
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>My Expense History</CardTitle>
            <CardDescription>
              {myExpenses.length} expense requests • Total: {totalAmount.toLocaleString()} {currentUser.currency}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {myExpenses.length === 0 ? (
              <div className="text-center py-8">
                <Plus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg mb-2">No Expenses Yet</h3>
                <p className="text-muted-foreground">
                  Click "Request Expense Approval" to submit your first expense
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Amount</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>
                        {expense.amount.toLocaleString()} {expense.currency}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {expense.description}
                      </TableCell>
                      <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(expense.status)}>
                          {expense.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {expense.status === 'pending' && (
                          <div className="flex items-center space-x-2">
                            <span className="text-sm">
                              {expense.approvals}/{expense.requiredApprovals}
                            </span>
                            <div className="w-16 bg-secondary rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${(expense.approvals / expense.requiredApprovals) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}
                        {expense.status === 'approved' && (
                          <span className="text-sm text-green-600">✓ Approved</span>
                        )}
                        {expense.status === 'rejected' && (
                          <span className="text-sm text-red-600">✗ Rejected</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </EmployeeLayout>
  );
}
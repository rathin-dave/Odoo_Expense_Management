import React from 'react';
import ManagerLayout from './ManagerLayout';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Expense } from '../App';
import { Check, X, Clock } from 'lucide-react';

interface ManagerPendingApprovalProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
}

export default function ManagerPendingApproval({ currentUser, onNavigate, onLogout, expenses, setExpenses }: ManagerPendingApprovalProps) {
  // Only show pending expenses from team members (not manager's own expenses)
  const pendingExpenses = expenses.filter(expense => 
    expense.status === 'pending' && expense.userId !== currentUser.id
  );

  const handleApprove = (expenseId: string) => {
    setExpenses(prev => prev.map(expense => 
      expense.id === expenseId 
        ? { ...expense, status: 'approved' as const, approvals: expense.requiredApprovals }
        : expense
    ));
  };

  const handleReject = (expenseId: string) => {
    setExpenses(prev => prev.map(expense => 
      expense.id === expenseId 
        ? { ...expense, status: 'rejected' as const }
        : expense
    ));
  };

  return (
    <ManagerLayout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="pending">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Pending Approval</h1>
          <p className="text-muted-foreground">Review and approve your team's expense requests</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{pendingExpenses.length}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting approval
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Amount</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {pendingExpenses.reduce((sum, expense) => sum + expense.amount, 0).toLocaleString()} {currentUser.currency}
              </div>
              <p className="text-xs text-muted-foreground">
                Pending approval value
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Average Amount</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {pendingExpenses.length > 0 
                  ? Math.round(pendingExpenses.reduce((sum, expense) => sum + expense.amount, 0) / pendingExpenses.length).toLocaleString()
                  : 0} {currentUser.currency}
              </div>
              <p className="text-xs text-muted-foreground">
                Per expense
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Team Pending Expenses</CardTitle>
            <CardDescription>
              {pendingExpenses.length} expenses from your team awaiting approval
            </CardDescription>
          </CardHeader>
          <CardContent>
            {pendingExpenses.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg mb-2">No Pending Approvals</h3>
                <p className="text-muted-foreground">All team expenses have been reviewed</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expense</TableHead>
                    <TableHead>Submitter</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Approvals</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>
                        <div>
                          <p>{expense.amount.toLocaleString()} {expense.currency}</p>
                        </div>
                      </TableCell>
                      <TableCell>{expense.userName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {expense.userRole.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {expense.description}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(expense.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(expense.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </ManagerLayout>
  );
}
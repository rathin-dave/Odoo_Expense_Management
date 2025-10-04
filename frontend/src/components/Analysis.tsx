import React from 'react';
import Layout from './Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Expense } from '../App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Calendar, DollarSign } from 'lucide-react';

interface AnalysisProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  expenses: Expense[];
}

export default function Analysis({ currentUser, onNavigate, onLogout, expenses }: AnalysisProps) {
  // Generate monthly data for the current year
  const currentYear = new Date().getFullYear();
  const monthlyData = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const monthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getFullYear() === currentYear && expenseDate.getMonth() + 1 === month;
    });
    
    return {
      month: new Date(currentYear, index).toLocaleDateString('en-US', { month: 'short' }),
      expenses: monthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      approved: monthExpenses.filter(e => e.status === 'approved').reduce((sum, expense) => sum + expense.amount, 0),
      pending: monthExpenses.filter(e => e.status === 'pending').reduce((sum, expense) => sum + expense.amount, 0)
    };
  });

  // Generate yearly data for the last 5 years
  const yearlyData = Array.from({ length: 5 }, (_, index) => {
    const year = currentYear - 4 + index;
    const yearExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getFullYear() === year;
    });
    
    return {
      year: year.toString(),
      expenses: yearExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      count: yearExpenses.length
    };
  });

  // Recent approvals and dates
  const recentApprovals = expenses
    .filter(expense => expense.status === 'approved')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const totalThisYear = expenses
    .filter(expense => new Date(expense.date).getFullYear() === currentYear)
    .reduce((sum, expense) => sum + expense.amount, 0);

  const approvedThisYear = expenses
    .filter(expense => 
      new Date(expense.date).getFullYear() === currentYear && expense.status === 'approved'
    )
    .reduce((sum, expense) => sum + expense.amount, 0);

  const approvalRate = totalThisYear > 0 ? (approvedThisYear / totalThisYear) * 100 : 0;

  return (
    <Layout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="analysis">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Analysis</h1>
          <p className="text-muted-foreground">Expense analytics and trends</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total This Year</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{totalThisYear.toLocaleString()} {currentUser.currency}</div>
              <p className="text-xs text-muted-foreground">
                {expenses.filter(e => new Date(e.date).getFullYear() === currentYear).length} transactions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Approval Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{approvalRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                This year
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Average Monthly</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {Math.round(totalThisYear / 12).toLocaleString()} {currentUser.currency}
              </div>
              <p className="text-xs text-muted-foreground">
                Based on this year
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Monthly Expenses Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Expenses ({currentYear})</CardTitle>
            <CardDescription>Expense breakdown by month and status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} ${currentUser.currency}`, '']}
                />
                <Bar dataKey="approved" stackId="a" fill="#22c55e" name="Approved" />
                <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Yearly Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Yearly Expense Trend</CardTitle>
              <CardDescription>Total expenses over the last 5 years</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={yearlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => [`${value.toLocaleString()} ${currentUser.currency}`, 'Total Expenses']}
                  />
                  <Line type="monotone" dataKey="expenses" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Approvals */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Approvals</CardTitle>
              <CardDescription>Latest approved expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentApprovals.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No recent approvals</p>
                ) : (
                  recentApprovals.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex-1">
                        <p className="text-sm">{expense.description}</p>
                        <p className="text-xs text-muted-foreground">by {expense.userName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{expense.amount.toLocaleString()} {expense.currency}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(expense.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
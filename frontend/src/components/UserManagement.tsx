import React, { useState } from 'react';
import Layout from './Layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User } from '../App';
import { Plus, Mail } from 'lucide-react';

interface UserManagementProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

export default function UserManagement({ currentUser, onNavigate, onLogout, users, setUsers }: UserManagementProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'employee' as 'manager' | 'employee' | 'CFO',
    country: currentUser.country,
    currency: currentUser.currency,
    managerId: ''
  });

  const managers = users.filter(user => user.role === 'manager' || user.role === 'CFO');

  const handleAddUser = () => {
    const userData: User = {
      id: Date.now().toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      country: newUser.country,
      currency: newUser.currency,
      managerId: newUser.managerId || undefined
    };

    setUsers(prev => [...prev, userData]);
    setNewUser({
      name: '',
      email: '',
      role: 'employee',
      country: currentUser.country,
      currency: currentUser.currency,
      managerId: ''
    });
    setIsDialogOpen(false);
    
    // Show success message with credentials
    alert(`User created successfully!\nUsername: ${userData.email}\nPassword: Test@123`);
  };

  const handleSendPassword = (userId: string) => {
    alert(`Password reset email sent to user ${userId}`);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'default';
      case 'CFO': return 'destructive';
      case 'manager': return 'secondary';
      case 'employee': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <Layout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="users">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl md:text-3xl mb-2">User Management</h1>
            <p className="text-muted-foreground">Manage system users and their roles</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add New User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account in the system</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select onValueChange={(value: 'manager' | 'employee' | 'CFO') => 
                    setNewUser(prev => ({ ...prev, role: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="employee">Employee</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="CFO">CFO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(newUser.role === 'employee') && (
                  <div className="space-y-2">
                    <Label htmlFor="manager">Manager</Label>
                    <Select onValueChange={(value) => setNewUser(prev => ({ ...prev, managerId: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select manager" />
                      </SelectTrigger>
                      <SelectContent>
                        {managers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.name} ({manager.role})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={newUser.country}
                    onChange={(e) => setNewUser(prev => ({ ...prev, country: e.target.value }))}
                    placeholder="Enter country"
                  />
                </div>

                <Button onClick={handleAddUser} className="w-full">
                  Add User
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>System Users</CardTitle>
            <CardDescription>All registered users in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const manager = user.managerId ? users.find(u => u.id === user.managerId) : null;
                  
                  return (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role)}>
                          {user.role.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {manager ? `${manager.name} (${manager.role})` : '-'}
                      </TableCell>
                      <TableCell>{user.country}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSendPassword(user.id)}
                        >
                          <Mail className="h-4 w-4 mr-2" />
                          Send Password
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
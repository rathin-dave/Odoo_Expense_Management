import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { motion } from 'motion/react';
import { toast } from 'sonner';

interface Country {
  name: {
    common: string;
  };
  currencies?: {
    [key: string]: {
      name: string;
    };
  };
}

interface SignupScreenProps {
  onSignup: (userData: {
    name: string;
    email: string;
    role: 'admin' | 'manager' | 'employee' | 'CFO';
    country: string;
    currency: string;
  }) => void;
  onNavigateToLogin: () => void;
}

export default function SignupScreen({ onSignup, onNavigateToLogin }: SignupScreenProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: '',
    currency: '',
    role: 'employee' as 'admin' | 'manager' | 'employee' | 'CFO',
    manager: ''
  });
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const response = await fetch('https://restcountries.com/v3.1/all?fields=name,currencies');
      const data = await response.json();
      setCountries(data.sort((a: Country, b: Country) => 
        a.name.common.localeCompare(b.name.common)
      ));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching countries:', error);
      // Fallback data
      setCountries([
        {
          name: { common: 'United States' },
          currencies: { USD: { name: 'US Dollar' } }
        },
        {
          name: { common: 'India' },
          currencies: { INR: { name: 'Indian Rupee' } }
        },
        {
          name: { common: 'United Kingdom' },
          currencies: { GBP: { name: 'British Pound' } }
        }
      ]);
      setLoading(false);
    }
  };

  const handleCountryChange = (countryName: string) => {
    const selectedCountry = countries.find(c => c.name.common === countryName);
    const currency = selectedCountry?.currencies ? 
      Object.keys(selectedCountry.currencies)[0] : 'USD';
    
    setFormData(prev => ({ 
      ...prev, 
      country: countryName,
      currency: currency
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!formData.country) {
      toast.error('Please select your country');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:8000/create_user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          role: formData.role,
          country: formData.country,
          manager: formData.role === 'employee' ? formData.manager : undefined
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Account created successfully!');
        // Navigate to login page
        onNavigateToLogin();
      } else {
        toast.error(data.detail || 'Failed to create account');
      }
    } catch (error) {
      console.error('Error creating account:', error);
      toast.error('Failed to connect to the server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2 text-foreground">Expense Manager</h1>
          <p className="text-muted-foreground text-sm">
            Powered by Odoo X Amalthea Hackathon IIT Gandhinagar 2025
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign Up</CardTitle>
            <CardDescription>Create your account to get started</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Select onValueChange={handleCountryChange} disabled={loading}>
                  <SelectTrigger>
                    <SelectValue placeholder={loading ? "Loading countries..." : "Select your country"} />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.name.common} value={country.name.common}>
                        {country.name.common}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select 
                  onValueChange={(value) => setFormData(prev => ({ 
                    ...prev, 
                    role: value as 'admin' | 'manager' | 'employee' | 'CFO' 
                  }))} 
                  defaultValue="employee"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="CFO">CFO</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === 'employee' && (
                <div className="space-y-2">
                  <Label htmlFor="manager">Manager Email</Label>
                  <Input
                    id="manager"
                    type="email"
                    value={formData.manager}
                    onChange={(e) => setFormData(prev => ({ ...prev, manager: e.target.value }))}
                    placeholder="Enter your manager's email"
                  />
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={!formData.country || isSubmitting}
              >
                {isSubmitting ? "Creating Account..." : "Sign Up"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <span className="text-sm text-muted-foreground">Already have an account? </span>
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={onNavigateToLogin}
              >
                Login
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
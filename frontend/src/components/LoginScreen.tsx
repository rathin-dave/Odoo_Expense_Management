import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { motion } from 'motion/react';
import { toast } from 'sonner';

interface LoginScreenProps {
  onLogin: (email: string, password: string, role: string) => void;
  onNavigateToSignup: () => void;
}

export default function LoginScreen({ onLogin, onNavigateToSignup }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaAnswer] = useState(Math.floor(Math.random() * 10) + 1);
  const [captchaInput, setCaptchaInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (parseInt(captchaInput) !== captchaAnswer) {
      setError('Incorrect captcha');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:8000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Call onLogin with the role from the response
        onLogin(email, password, data.role);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Failed to connect to the server. Please try again.');
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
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
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your credentials to access the system</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Username/Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="captcha">What is {captchaAnswer} + 0?</Label>
                <Input
                  id="captcha"
                  type="number"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="Enter the answer"
                  required
                />
              </div>

              {error && (
                <div className="text-red-500 text-sm mt-2">{error}</div>
              )}
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>
            </form>

            <div className="mt-6 space-y-2 text-center">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={async () => {
                  if (!email) {
                    toast.error("Please enter your email address first");
                    return;
                  }
                  
                  try {
                    const response = await fetch('http://localhost:8000/forgot_password', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({ email }),
                    });
                    
                    const data = await response.json();
                    
                    if (data.success) {
                      toast.success("Password has been reset. Check your email for the new password.");
                    } else {
                      toast.error(data.message || "Failed to reset password");
                    }
                  } catch (err) {
                    toast.error("Failed to connect to the server. Please try again.");
                    console.error('Forgot password error:', err);
                  }
                }}
              >
                Forgot Password?
              </button>
              <div>
                <span className="text-sm text-muted-foreground">Don't have an account? </span>
                <button
                  type="button"
                  className="text-sm text-primary hover:underline"
                  onClick={onNavigateToSignup}
                >
                  Sign Up
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
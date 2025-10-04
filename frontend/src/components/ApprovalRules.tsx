import React, { useState } from 'react';
import Layout from './Layout';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { User, ApprovalRule } from '../App';
import { Settings, Percent, UserCheck, GitMerge, Save } from 'lucide-react';

interface ApprovalRulesProps {
  currentUser: User;
  onNavigate: (screen: string) => void;
  onLogout: () => void;
  rules: ApprovalRule[];
  setRules: React.Dispatch<React.SetStateAction<ApprovalRule[]>>;
}

export default function ApprovalRules({ currentUser, onNavigate, onLogout, rules, setRules }: ApprovalRulesProps) {
  const [editingRule, setEditingRule] = useState<string | null>(null);
  const [tempConfig, setTempConfig] = useState<any>({});

  const handleToggleRule = (ruleId: string) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ));
  };

  const handleEditRule = (rule: ApprovalRule) => {
    setEditingRule(rule.id);
    setTempConfig(rule.config);
  };

  const handleSaveRule = (ruleId: string) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, config: tempConfig } : rule
    ));
    setEditingRule(null);
    setTempConfig({});
  };

  const handleCancelEdit = () => {
    setEditingRule(null);
    setTempConfig({});
  };

  const getRuleIcon = (type: string) => {
    switch (type) {
      case 'percentage': return <Percent className="h-5 w-5" />;
      case 'specific': return <UserCheck className="h-5 w-5" />;
      case 'hybrid': return <GitMerge className="h-5 w-5" />;
      default: return <Settings className="h-5 w-5" />;
    }
  };

  const getRuleDescription = (rule: ApprovalRule) => {
    switch (rule.type) {
      case 'percentage':
        return `If ${rule.config.percentage}% of approvers approve → Expense approved`;
      case 'specific':
        return `If ${rule.config.specificApprover} approves → Expense auto-approved`;
      case 'hybrid':
        return `${rule.config.hybridPercentage}% OR ${rule.config.hybridSpecificApprover} approves`;
      default:
        return 'No description available';
    }
  };

  return (
    <Layout currentUser={currentUser} onNavigate={onNavigate} onLogout={onLogout} currentPage="rules">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Approval Rules</h1>
          <p className="text-muted-foreground">Configure how expense approvals are handled</p>
        </div>

        {/* Rule Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Active Rules</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{rules.filter(rule => rule.enabled).length}</div>
              <p className="text-xs text-muted-foreground">
                Out of {rules.length} total rules
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Rule Types</CardTitle>
              <GitMerge className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">3</div>
              <p className="text-xs text-muted-foreground">
                Percentage, Specific, Hybrid
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Default Action</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">Manual</div>
              <p className="text-xs text-muted-foreground">
                When no rules match
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Rules Configuration */}
        <div className="space-y-4">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getRuleIcon(rule.type)}
                    <div>
                      <CardTitle className="text-lg">{rule.name}</CardTitle>
                      <CardDescription>{getRuleDescription(rule)}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                      {rule.enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={() => handleToggleRule(rule.id)}
                    />
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {editingRule === rule.id ? (
                  <div className="space-y-4">
                    {rule.type === 'percentage' && (
                      <div className="space-y-2">
                        <Label htmlFor="percentage">Required Percentage</Label>
                        <Input
                          id="percentage"
                          type="number"
                          min="1"
                          max="100"
                          value={tempConfig.percentage || ''}
                          onChange={(e) => setTempConfig(prev => ({ 
                            ...prev, 
                            percentage: parseInt(e.target.value) 
                          }))}
                          placeholder="e.g., 60"
                        />
                        <p className="text-xs text-muted-foreground">
                          Percentage of approvers required for auto-approval
                        </p>
                      </div>
                    )}

                    {rule.type === 'specific' && (
                      <div className="space-y-2">
                        <Label htmlFor="specific">Specific Approver</Label>
                        <Select onValueChange={(value) => setTempConfig(prev => ({ 
                          ...prev, 
                          specificApprover: value 
                        }))}>
                          <SelectTrigger>
                            <SelectValue placeholder={tempConfig.specificApprover || "Select approver"} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CFO">CFO</SelectItem>
                            <SelectItem value="Director">Director</SelectItem>
                            <SelectItem value="Admin">Admin</SelectItem>
                            <SelectItem value="Manager">Manager</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          If this role approves, expense is auto-approved
                        </p>
                      </div>
                    )}

                    {rule.type === 'hybrid' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="hybrid-percentage">Required Percentage</Label>
                          <Input
                            id="hybrid-percentage"
                            type="number"
                            min="1"
                            max="100"
                            value={tempConfig.hybridPercentage || ''}
                            onChange={(e) => setTempConfig(prev => ({ 
                              ...prev, 
                              hybridPercentage: parseInt(e.target.value) 
                            }))}
                            placeholder="e.g., 60"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="hybrid-specific">OR Specific Approver</Label>
                          <Select onValueChange={(value) => setTempConfig(prev => ({ 
                            ...prev, 
                            hybridSpecificApprover: value 
                          }))}>
                            <SelectTrigger>
                              <SelectValue placeholder={tempConfig.hybridSpecificApprover || "Select approver"} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="CFO">CFO</SelectItem>
                              <SelectItem value="Director">Director</SelectItem>
                              <SelectItem value="Admin">Admin</SelectItem>
                              <SelectItem value="Manager">Manager</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Either percentage OR specific approver can approve
                        </p>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button onClick={() => handleSaveRule(rule.id)}>
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button variant="outline" onClick={handleCancelEdit}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      {rule.type === 'percentage' && (
                        <p className="text-sm">Required percentage: <span className="font-semibold">{rule.config.percentage}%</span></p>
                      )}
                      {rule.type === 'specific' && (
                        <p className="text-sm">Specific approver: <span className="font-semibold">{rule.config.specificApprover}</span></p>
                      )}
                      {rule.type === 'hybrid' && (
                        <div>
                          <p className="text-sm">Required percentage: <span className="font-semibold">{rule.config.hybridPercentage}%</span></p>
                          <p className="text-sm">OR specific approver: <span className="font-semibold">{rule.config.hybridSpecificApprover}</span></p>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Works best for {rule.type === 'percentage' ? 'team-based approvals' : 
                                      rule.type === 'specific' ? 'authority-based decisions' : 
                                      'flexible approval workflows'}
                      </p>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      onClick={() => handleEditRule(rule)}
                      disabled={!rule.enabled}
                    >
                      Configure
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Rule Information */}
        <Card>
          <CardHeader>
            <CardTitle>How Approval Rules Work</CardTitle>
            <CardDescription>Understanding the approval workflow</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2">Rule Priority</h4>
                <p className="text-muted-foreground">
                  Rules are evaluated in order. The first matching enabled rule determines the approval outcome.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Fallback Behavior</h4>
                <p className="text-muted-foreground">
                  If no rules match or all rules are disabled, expenses require manual approval by administrators.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Rule Types</h4>
                <ul className="space-y-1 text-muted-foreground ml-4">
                  <li>• <strong>Percentage:</strong> Democratic approval based on majority consensus</li>
                  <li>• <strong>Specific:</strong> Authority-based approval by designated roles</li>
                  <li>• <strong>Hybrid:</strong> Flexible combination of both approaches</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
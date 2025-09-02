'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { format, addDays, addWeeks, addMonths, addQuarters, addYears } from 'date-fns';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

import { recurringTransactionSchema } from '@/lib/validation';
import type { RecurringTemplateRequest, TransactionEntryType, AccountResponse, Category, RecurrenceFrequency } from '@/types/financial';

import { Calendar, DollarSign, Repeat, Clock } from 'lucide-react';

interface RecurringTransactionFormProps {
  className?: string;
  onSuccess?: (templateId: string) => void;
  onCancel?: () => void;
  initialData?: Partial<RecurringTemplateRequest>;
}

const TRANSACTION_TYPES: Array<{ value: TransactionEntryType; label: string; color: string }> = [
  { value: 'INCOME', label: 'Income', color: 'bg-green-500' },
  { value: 'EXPENSE', label: 'Expense', color: 'bg-red-500' }
];

const FREQUENCY_OPTIONS: Array<{ value: RecurrenceFrequency; label: string; description: string }> = [
  { value: 'DAILY', label: 'Daily', description: 'Every day' },
  { value: 'WEEKLY', label: 'Weekly', description: 'Every week' },
  { value: 'BIWEEKLY', label: 'Bi-weekly', description: 'Every 2 weeks' },
  { value: 'MONTHLY', label: 'Monthly', description: 'Every month' },
  { value: 'BIMONTHLY', label: 'Bi-monthly', description: 'Every 2 months' },
  { value: 'QUARTERLY', label: 'Quarterly', description: 'Every 3 months' },
  { value: 'SEMIANNUALLY', label: 'Semi-annually', description: 'Every 6 months' },
  { value: 'ANNUALLY', label: 'Annually', description: 'Every year' }
];

export function RecurringTransactionForm({
  className,
  onSuccess,
  onCancel,
  initialData,
  ...props
}: RecurringTransactionFormProps) {
  const router = useRouter();
  
  const [formData, setFormData] = useState<Partial<RecurringTemplateRequest>>({
    accountId: initialData?.accountId || '',
    name: initialData?.name || '',
    amount: initialData?.amount || 0,
    type: initialData?.type || 'EXPENSE',
    categoryId: initialData?.categoryId || '',
    frequency: initialData?.frequency || 'MONTHLY',
    startDate: initialData?.startDate || new Date(),
    endDate: initialData?.endDate || undefined,
    autoGenerate: initialData?.autoGenerate || false,
  });
  
  const [accounts, setAccounts] = useState<AccountResponse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [nextOccurrences, setNextOccurrences] = useState<Date[]>([]);

  // Load accounts and categories
  useEffect(() => {
    async function loadData() {
      try {
        // Load accounts
        const accountsResponse = await fetch('/api/accounts');
        if (accountsResponse.ok) {
          const accountsData = await accountsResponse.json();
          const allAccounts: AccountResponse[] = [];
          Object.values(accountsData.accounts as Record<string, AccountResponse[]>).forEach((accountGroup) => {
            allAccounts.push(...accountGroup);
          });
          setAccounts(allAccounts);
        }

        // Load categories
        const categoriesResponse = await fetch('/api/categories?hierarchical=true');
        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json();
          
          // Flatten hierarchical categories for easier selection
          const flattenCategories = (cats: Array<Category & { children?: Category[] }>, level = 0): Category[] => {
            const result: Category[] = [];
            cats.forEach(cat => {
              result.push({
                ...cat,
                name: '  '.repeat(level) + cat.name,
                level
              });
              if (cat.children && cat.children.length > 0) {
                result.push(...flattenCategories(cat.children, level + 1));
              }
            });
            return result;
          };

          setCategories(flattenCategories(categoriesData.categories));
        }
      } catch {
        toast.error('Failed to load form data');
      } finally {
        setIsLoadingData(false);
      }
    }
    
    loadData();
  }, []);

  const calculateNextOccurrences = useCallback(() => {
    if (!formData.startDate || !formData.frequency) return;

    const occurrences: Date[] = [];
    let currentDate = new Date(formData.startDate);
    
    // Generate next 5 occurrences for preview
    for (let i = 0; i < 5; i++) {
      occurrences.push(new Date(currentDate));
      
      switch (formData.frequency) {
        case 'DAILY':
          currentDate = addDays(currentDate, 1);
          break;
        case 'WEEKLY':
          currentDate = addWeeks(currentDate, 1);
          break;
        case 'BIWEEKLY':
          currentDate = addWeeks(currentDate, 2);
          break;
        case 'MONTHLY':
          currentDate = addMonths(currentDate, 1);
          break;
        case 'BIMONTHLY':
          currentDate = addMonths(currentDate, 2);
          break;
        case 'QUARTERLY':
          currentDate = addQuarters(currentDate, 1);
          break;
        case 'SEMIANNUALLY':
          currentDate = addMonths(currentDate, 6);
          break;
        case 'ANNUALLY':
          currentDate = addYears(currentDate, 1);
          break;
      }
    }
    
    setNextOccurrences(occurrences);
  }, [formData.startDate, formData.frequency]);

  // Calculate next occurrences when frequency or start date changes
  useEffect(() => {
    if (formData.startDate && formData.frequency) {
      calculateNextOccurrences();
    }
  }, [formData.startDate, formData.frequency, calculateNextOccurrences]);

  const handleInputChange = (field: keyof RecurringTemplateRequest, value: string | number | Date | boolean | undefined) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    try {
      recurringTransactionSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      const fieldErrors: Record<string, string> = {};
      if (error && typeof error === 'object' && 'errors' in error) {
        const zodError = error as { errors: Array<{ path: string[]; message: string }> };
        zodError.errors?.forEach((err) => {
          const field = err.path[0];
          if (field) {
            fieldErrors[field] = err.message;
          }
        });
      }
      setErrors(fieldErrors);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the form errors');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/transactions/recurring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create recurring template');
      }

      const data = await response.json();
      
      toast.success(`Recurring template created successfully`);
      
      if (onSuccess) {
        onSuccess(data.template.id);
      } else {
        router.push('/dashboard');
      }
      
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create recurring template');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedFrequency = FREQUENCY_OPTIONS.find(f => f.value === formData.frequency);

  return (
    <div className={cn('space-y-6', className)} {...props}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Repeat className="h-5 w-5" />
              Recurring Transaction Template
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Template Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Template Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Monthly Rent, Weekly Groceries"
                value={formData.name || ''}
                onChange={(e) => handleInputChange('name', e.target.value)}
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>

            {/* Account Selection */}
            <div className="space-y-2">
              <Label htmlFor="account">Account *</Label>
              <Select
                value={formData.accountId}
                onValueChange={(value) => handleInputChange('accountId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingData ? "Loading accounts..." : "Select an account"} />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{account.name}</span>
                        <Badge variant="outline" className="ml-2">
                          {account.type}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.accountId && <p className="text-sm text-red-500">{errors.accountId}</p>}
            </div>

            {/* Transaction Type */}
            <div className="space-y-2">
              <Label>Transaction Type *</Label>
              <div className="flex gap-2">
                {TRANSACTION_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    type="button"
                    variant={formData.type === type.value ? "default" : "outline"}
                    onClick={() => handleInputChange('type', type.value)}
                    className="flex-1"
                  >
                    <div className={cn("w-2 h-2 rounded-full mr-2", type.color)} />
                    {type.label}
                  </Button>
                ))}
              </div>
              {errors.type && <p className="text-sm text-red-500">{errors.type}</p>}
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Amount *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.amount || ''}
                  onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                  className="pl-10"
                />
              </div>
              {errors.amount && <p className="text-sm text-red-500">{errors.amount}</p>}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.categoryId || ''}
                onValueChange={(value) => handleInputChange('categoryId', value || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingData ? "Loading categories..." : "Select a category (optional)"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No Category</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        {category.color && (
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: category.color }}
                          />
                        )}
                        <span>{category.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && <p className="text-sm text-red-500">{errors.categoryId}</p>}
            </div>

            {/* Frequency */}
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency *</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value) => handleInputChange('frequency', value as RecurrenceFrequency)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FREQUENCY_OPTIONS.map((freq) => (
                    <SelectItem key={freq.value} value={freq.value}>
                      <div>
                        <div className="font-medium">{freq.label}</div>
                        <div className="text-sm text-muted-foreground">{freq.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.frequency && <p className="text-sm text-red-500">{errors.frequency}</p>}
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate ? format(formData.startDate, 'yyyy-MM-dd') : ''}
                  onChange={(e) => handleInputChange('startDate', new Date(e.target.value))}
                  className="pl-10"
                  min={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              {errors.startDate && <p className="text-sm text-red-500">{errors.startDate}</p>}
            </div>

            {/* End Date (Optional) */}
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date (Optional)</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate ? format(formData.endDate, 'yyyy-MM-dd') : ''}
                  onChange={(e) => handleInputChange('endDate', e.target.value ? new Date(e.target.value) : undefined)}
                  className="pl-10"
                  min={formData.startDate ? format(formData.startDate, 'yyyy-MM-dd') : undefined}
                />
              </div>
              {errors.endDate && <p className="text-sm text-red-500">{errors.endDate}</p>}
            </div>

            {/* Auto Generate */}
            <div className="flex items-center space-x-2">
              <Switch
                id="autoGenerate"
                checked={formData.autoGenerate || false}
                onCheckedChange={(checked) => handleInputChange('autoGenerate', checked)}
              />
              <Label htmlFor="autoGenerate">Auto-generate transactions</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              When enabled, transactions will be created automatically based on the schedule.
            </p>
          </CardContent>
        </Card>

        {/* Schedule Preview */}
        {nextOccurrences.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Schedule Preview</CardTitle>
              {selectedFrequency && (
                <p className="text-sm text-muted-foreground">
                  {selectedFrequency.description}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm font-medium">Next 5 occurrences:</p>
                {nextOccurrences.map((date, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>#{index + 1}</span>
                    <span>{format(date, 'PPP')}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Actions */}
        <div className="flex gap-3 justify-end">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading} className="min-w-[120px]">
            {isLoading ? (
              <>
                <Clock className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Template'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
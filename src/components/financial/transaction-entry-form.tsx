'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { format } from 'date-fns';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import { transactionEntrySchema } from '@/lib/validation';
import type { TransactionEntryRequest, TransactionEntryType, AccountResponse, BalancePreview, Category } from '@/types/financial';

import { Calendar, DollarSign, FileText, Clock } from 'lucide-react';

interface TransactionEntryFormProps {
  className?: string;
  onSuccess?: (transactionId: string) => void;
  onCancel?: () => void;
  initialData?: Partial<TransactionEntryRequest>;
}

const TRANSACTION_TYPES: Array<{ value: TransactionEntryType; label: string; color: string }> = [
  { value: 'INCOME', label: 'Income', color: 'bg-green-500' },
  { value: 'EXPENSE', label: 'Expense', color: 'bg-red-500' },
  { value: 'TRANSFER', label: 'Transfer', color: 'bg-blue-500' }
];

export function TransactionEntryForm({
  className,
  onSuccess,
  onCancel,
  initialData,
  ...props
}: TransactionEntryFormProps) {
  const router = useRouter();
  
  const [formData, setFormData] = useState<Partial<TransactionEntryRequest>>({
    accountId: initialData?.accountId || '',
    amount: initialData?.amount || 0,
    type: initialData?.type || 'EXPENSE',
    description: initialData?.description || '',
    categoryId: initialData?.categoryId || '',
    date: initialData?.date || new Date(),
    notes: initialData?.notes || '',
  });
  
  const [accounts, setAccounts] = useState<AccountResponse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [balancePreview, setBalancePreview] = useState<BalancePreview | null>(null);

  // Auto-save draft functionality
  useEffect(() => {
    const draftKey = 'transaction-entry-draft';
    const savedDraft = localStorage.getItem(draftKey);
    
    if (savedDraft && !initialData) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(prev => ({ ...prev, ...draft }));
      } catch (error) {
        console.error('Failed to load draft:', error);
      }
    }

    const saveInterval = setInterval(() => {
      if (formData.description || formData.amount) {
        localStorage.setItem(draftKey, JSON.stringify({
          ...formData,
          lastSaved: new Date().toISOString()
        }));
      }
    }, 5000); // Save every 5 seconds

    return () => clearInterval(saveInterval);
  }, [formData, initialData]);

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
                name: '  '.repeat(level) + cat.name, // Indent subcategories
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
        setIsLoadingAccounts(false);
        setIsLoadingCategories(false);
      }
    }
    
    loadData();
  }, []);

  const updateBalancePreview = useCallback(async () => {
    if (!formData.accountId || !formData.amount || !formData.type) return;

    const selectedAccount = accounts.find(acc => acc.id === formData.accountId);
    if (!selectedAccount) return;

    const currentBalance = parseFloat(selectedAccount.balance);
    
    // Determine if this increases or decreases the balance
    let projectedBalance = currentBalance;
    const changeType: 'increase' | 'decrease' = formData.type === 'INCOME' ? 'increase' : 'decrease';
    
    if (formData.type === 'INCOME') {
      projectedBalance = currentBalance + formData.amount;
    } else if (formData.type === 'EXPENSE') {
      projectedBalance = currentBalance - formData.amount;
    }
    
    setBalancePreview({
      accountId: formData.accountId,
      accountName: selectedAccount.name,
      currentBalance: selectedAccount.balance,
      projectedBalance: projectedBalance.toFixed(2),
      changeAmount: formData.amount.toFixed(2),
      changeType,
      netWorthImpact: selectedAccount.includeInNetWorth ? formData.amount.toFixed(2) : '0.00'
    });
  }, [formData.accountId, formData.amount, formData.type, accounts]);

  // Update balance preview when account or amount changes
  useEffect(() => {
    if (formData.accountId && formData.amount && formData.amount > 0) {
      updateBalancePreview();
    } else {
      setBalancePreview(null);
    }
  }, [formData.accountId, formData.amount, formData.type, updateBalancePreview]);

  const handleInputChange = (field: keyof TransactionEntryRequest, value: string | number | Date | undefined) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    try {
      transactionEntrySchema.parse(formData);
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
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create transaction');
      }

      const data = await response.json();
      
      // Clear the draft
      localStorage.removeItem('transaction-entry-draft');
      
      toast.success(`Transaction created successfully`);
      
      if (onSuccess) {
        onSuccess(data.transaction.id);
      } else {
        router.push('/dashboard');
      }
      
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create transaction');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className={cn('space-y-6', className)} {...props}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              New Transaction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Account Selection */}
            <div className="space-y-2">
              <Label htmlFor="account">Account *</Label>
              <Select
                value={formData.accountId}
                onValueChange={(value) => handleInputChange('accountId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingAccounts ? "Loading accounts..." : "Select an account"} />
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

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="description"
                  placeholder="Enter transaction description"
                  value={formData.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="pl-10"
                />
              </div>
              {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.categoryId || ''}
                onValueChange={(value) => handleInputChange('categoryId', value || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isLoadingCategories ? "Loading categories..." : "Select a category (optional)"} />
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

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  value={formData.date ? format(formData.date, 'yyyy-MM-dd') : ''}
                  onChange={(e) => handleInputChange('date', new Date(e.target.value))}
                  className="pl-10"
                  max={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              {errors.date && <p className="text-sm text-red-500">{errors.date}</p>}
            </div>

            {/* Notes (Optional) */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="notes"
                  placeholder="Additional notes (optional)"
                  value={formData.notes || ''}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="pl-10"
                />
              </div>
              {errors.notes && <p className="text-sm text-red-500">{errors.notes}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Balance Preview */}
        {balancePreview && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Balance Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Current Balance:</span>
                <span>${balancePreview.currentBalance}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Change:</span>
                <span className={cn(
                  balancePreview.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                )}>
                  {balancePreview.changeType === 'increase' ? '+' : '-'}${balancePreview.changeAmount}
                </span>
              </div>
              <div className="flex justify-between text-sm font-medium border-t pt-2">
                <span>New Balance:</span>
                <span>${balancePreview.projectedBalance}</span>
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
              'Create Transaction'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
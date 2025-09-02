'use client';

import { useCallback, useState } from 'react';
import { useApi, ApiState } from './use-api';
import { AccountService } from '@/lib/account-service';
import { FinancialAccount, CreateAccountRequest, UpdateAccountRequest, AccountListResponse } from '@/types/financial';
import { toast } from 'sonner';

export function useAccounts() {
  const fetchAccounts = useCallback(async (): Promise<AccountListResponse> => {
    const response = await fetch('/api/accounts');
    if (!response.ok) {
      throw new Error('Failed to fetch accounts');
    }
    return response.json();
  }, []);

  const createAccount = useCallback(async (data: CreateAccountRequest): Promise<FinancialAccount> => {
    const response = await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create account');
    }
    
    return response.json();
  }, []);

  const updateAccount = useCallback(async ({ id, ...data }: UpdateAccountRequest & { id: string }): Promise<FinancialAccount> => {
    const response = await fetch(`/api/accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update account');
    }
    
    return response.json();
  }, []);

  const deactivateAccount = useCallback(async (id: string): Promise<void> => {
    const response = await fetch(`/api/accounts/${id}/deactivate`, {
      method: 'POST',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to deactivate account');
    }
  }, []);

  const calculateBalance = useCallback(async (accountId: string): Promise<number> => {
    return AccountService.calculateRealTimeBalance(accountId);
  }, []);

  // API hooks
  const accountsQuery = useApi(() => fetchAccounts(), {
    immediate: false,
    onError: (error) => {
      console.error('Failed to fetch accounts:', error);
      toast.error('Failed to load accounts');
    },
  });

  // For mutations that need parameters, we'll use a different approach
  const [createState, setCreateState] = useState<ApiState<FinancialAccount>>({
    data: null,
    loading: false,
    error: null,
  });

  const [updateState, setUpdateState] = useState<ApiState<FinancialAccount>>({
    data: null,
    loading: false,
    error: null,
  });

  const [deactivateState, setDeactivateState] = useState<ApiState<void>>({
    data: null,
    loading: false,
    error: null,
  });

  const executeCreate = useCallback(async (data: CreateAccountRequest) => {
    setCreateState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await createAccount(data);
      setCreateState({ data: result, loading: false, error: null });
      toast.success('Account created successfully');
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create account';
      setCreateState(prev => ({ ...prev, loading: false, error: errorMessage }));
      toast.error(errorMessage);
      throw error;
    }
  }, [createAccount]);

  const executeUpdate = useCallback(async (data: UpdateAccountRequest & { id: string }) => {
    setUpdateState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await updateAccount(data);
      setUpdateState({ data: result, loading: false, error: null });
      toast.success('Account updated successfully');
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update account';
      setUpdateState(prev => ({ ...prev, loading: false, error: errorMessage }));
      toast.error(errorMessage);
      throw error;
    }
  }, [updateAccount]);

  const executeDeactivate = useCallback(async (id: string) => {
    setDeactivateState(prev => ({ ...prev, loading: true, error: null }));
    try {
      await deactivateAccount(id);
      setDeactivateState({ data: null, loading: false, error: null });
      toast.success('Account deactivated successfully');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to deactivate account';
      setDeactivateState(prev => ({ ...prev, loading: false, error: errorMessage }));
      toast.error(errorMessage);
      throw error;
    }
  }, [deactivateAccount]);

  return {
    // Data and states
    accounts: accountsQuery.data,
    isLoading: accountsQuery.loading,
    error: accountsQuery.error,
    
    // Actions
    fetchAccounts: accountsQuery.execute,
    createAccount: executeCreate,
    updateAccount: executeUpdate,
    deactivateAccount: executeDeactivate,
    calculateBalance,
    
    // Mutation states
    isCreating: createState.loading,
    isUpdating: updateState.loading,
    isDeactivating: deactivateState.loading,
    
    // Reset functions
    resetAccountsQuery: accountsQuery.reset,
  };
}
'use client';

import { useCallback } from 'react';
import { useApi } from './use-api';
import { DashboardSummaryResponse } from '@/types/financial';
import { toast } from 'sonner';

export function useDashboard() {
  const fetchDashboardData = useCallback(async (): Promise<DashboardSummaryResponse> => {
    const response = await fetch('/api/dashboard/summary');
    if (!response.ok) {
      throw new Error('Failed to fetch dashboard data');
    }
    return response.json();
  }, []);

  const dashboardQuery = useApi(fetchDashboardData, {
    immediate: true, // Auto-fetch data on mount
    onError: (error) => {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    },
  });

  return {
    // Data and states
    data: dashboardQuery.data,
    isLoading: dashboardQuery.loading,
    error: dashboardQuery.error,
    
    // Actions
    fetchDashboardData: dashboardQuery.execute,
    refreshData: dashboardQuery.execute,
    
    // Reset
    reset: dashboardQuery.reset,
  };
}
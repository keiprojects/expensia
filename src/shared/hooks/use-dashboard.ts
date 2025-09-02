'use client';

import { useState, useEffect } from 'react';
import { DashboardSummaryResponse } from '@/types/financial';
import { toast } from 'sonner';

export function useDashboard() {
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard/summary');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch dashboard data: ${response.status}`);
      }
      
      const result = await response.json();
      
      setData(result);
      setIsLoading(false);
      
      return result;
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load dashboard data';
      setError(errorMessage);
      setIsLoading(false);
      toast.error('Failed to load dashboard data');
      throw err;
    }
  };

  // Auto-fetch on mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  return {
    data,
    isLoading,
    error,
    fetchDashboardData,
    refreshData: fetchDashboardData,
    reset: () => {
      setData(null);
      setIsLoading(false);
      setError(null);
    },
  };
}
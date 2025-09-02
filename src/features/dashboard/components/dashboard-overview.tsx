'use client';

import { useState, useEffect } from 'react';
import { useDashboard } from '@/shared/hooks/use-dashboard';
import { 
  Card, 
  CardContent,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertCircle, Plus } from 'lucide-react';
import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { EmptyDashboard } from './empty-dashboard';
import { FinancialChart } from './financial-chart';
import { formatters } from '@/shared/utils/format';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Widget types
interface Widget {
  id: string;
  title: string;
  content: React.ReactNode;
}

// Sortable widget component
function SortableWidget({ widget }: { widget: Widget }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      className="cursor-move hover:shadow-lg transition-shadow"
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium">{widget.title}</h3>
          <div className="w-2 h-2 bg-muted-foreground/30 rounded-full"></div>
        </div>
        {widget.content}
      </CardContent>
    </Card>
  );
}

interface DashboardOverviewProps {
  className?: string;
  userName?: string;
}

export function DashboardOverview({ className, userName }: DashboardOverviewProps) {
  const { data: dashboardData, isLoading, error, fetchDashboardData: refetch } = useDashboard();
  
  // Debug logging (remove in production)
  // console.log('DashboardOverview render:', { 
  //   isLoading, 
  //   hasData: !!dashboardData, 
  //   error,
  //   dataKeys: dashboardData ? Object.keys(dashboardData) : 'null'
  // });
  
  const [balanceVisible] = useState(true);
  
  // Widget definitions with content
  const [widgets, setWidgets] = useState<Widget[]>([
    {
      id: 'spending-breakdown',
      title: 'Spending Breakdown',
      content: (
        <div className="flex items-center justify-center h-32 bg-muted/30 rounded-lg">
          <div className="text-center text-sm text-muted-foreground">
            📊 Pie Chart
            <br />
            <span className="text-xs">Drag to rearrange</span>
          </div>
        </div>
      )
    },
    {
      id: 'monthly-spending',
      title: 'Monthly Spending',
      content: (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">This Month</span>
            <span className="font-medium">₱12,450</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div className="bg-green-500 h-2 rounded-full" style={{width: '65%'}}></div>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>₱8,092 spent</span>
            <span>₱4,358 left</span>
          </div>
        </div>
      )
    },
    {
      id: 'top-categories',
      title: 'Top Categories',
      content: (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Food</span>
            </div>
            <span className="font-medium">₱3,200</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Transport</span>
            </div>
            <span className="font-medium">₱1,800</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span>Utilities</span>
            </div>
            <span className="font-medium">₱1,200</span>
          </div>
        </div>
      )
    },
    {
      id: 'balance-trend',
      title: 'Balance Trend',
      content: (
        <div className="flex items-center justify-center h-20 bg-muted/30 rounded-lg">
          <div className="text-center text-sm text-muted-foreground">
            📈 7-day trend
          </div>
        </div>
      )
    },
    {
      id: 'quick-stats',
      title: 'Quick Stats',
      content: (
        <div className="grid grid-cols-2 gap-3 text-center">
          <div>
            <p className="text-lg font-bold text-green-500">15</p>
            <p className="text-xs text-muted-foreground">Income</p>
          </div>
          <div>
            <p className="text-lg font-bold text-red-500">42</p>
            <p className="text-xs text-muted-foreground">Expenses</p>
          </div>
        </div>
      )
    },
    {
      id: 'savings-goal',
      title: 'Savings Goal',
      content: (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Emergency Fund</span>
            <span className="font-medium">68%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full" style={{width: '68%'}}></div>
          </div>
          <div className="text-xs text-muted-foreground">₱34,000 / ₱50,000</div>
        </div>
      )
    }
  ]);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over!.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  // Smart refresh triggers
  useEffect(() => {
    let lastFetchTime = Date.now();

    // Refresh when user returns to tab (after being away)
    const handleVisibilityChange = () => {
      if (!document.hidden && dashboardData) {
        // Only refresh if data is older than 2 minutes
        const timeSinceLastFetch = Date.now() - lastFetchTime;
        if (timeSinceLastFetch > 120000) { // 2 minutes
          refetch();
          lastFetchTime = Date.now();
        }
      }
    };

    // Refresh when user focuses on window (from another app/tab)
    const handleFocus = () => {
      if (dashboardData) {
        const timeSinceLastFetch = Date.now() - lastFetchTime;
        if (timeSinceLastFetch > 60000) { // 1 minute
          refetch();
          lastFetchTime = Date.now();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refetch, dashboardData]);

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading && !dashboardData) {
    return (
      <div className={`space-y-4 ${className || ''}`}>
        {/* Header skeleton - matches actual header with Add Expense + Refresh buttons */}
        <div className="flex items-center justify-between">
          <div className="animate-pulse space-y-2">
            <div className="h-9 w-32 bg-muted rounded" /> {/* Dashboard title */}
            <div className="h-4 w-48 bg-muted rounded" /> {/* Subtitle */}
          </div>
          <div className="flex space-x-2">
            <div className="h-10 w-28 bg-muted rounded animate-pulse" /> {/* Add Expense button */}
            <div className="h-10 w-10 bg-muted rounded animate-pulse" /> {/* Refresh button */}
          </div>
        </div>
        
        {/* Financial summary cards skeleton - Enhanced section cards layout */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-muted rounded-lg animate-pulse">
              {/* Card Header */}
              <div className="p-6 pb-2">
                <div className="h-4 w-20 bg-muted-foreground/20 rounded mb-2" /> {/* Description */}
                <div className="h-8 w-24 bg-muted-foreground/20 rounded mb-4" /> {/* Title/Amount */}
                <div className="h-6 w-16 bg-muted-foreground/20 rounded" /> {/* Badge */}
              </div>
              {/* Card Footer */}
              <div className="p-6 pt-2">
                <div className="h-4 w-28 bg-muted-foreground/20 rounded mb-1" /> {/* Trend text */}
                <div className="h-3 w-20 bg-muted-foreground/20 rounded" /> {/* Subtitle */}
              </div>
            </div>
          ))}
        </div>

        {/* Financial chart skeleton - matches actual chart height */}
        <div className="bg-muted rounded-lg animate-pulse p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted-foreground/20 rounded" /> {/* Title */}
              <div className="h-4 w-48 bg-muted-foreground/20 rounded" /> {/* Description */}
            </div>
            <div className="h-8 w-32 bg-muted-foreground/20 rounded" /> {/* Time range selector */}
          </div>
          <div className="h-64 bg-muted-foreground/10 rounded" /> {/* Chart area */}
        </div>

        {/* Widget cards skeleton - 3x2 grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-muted rounded-lg animate-pulse p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="h-4 w-24 bg-muted-foreground/20 rounded" /> {/* Widget title */}
                <div className="h-2 w-2 bg-muted-foreground/30 rounded-full" /> {/* Drag indicator */}
              </div>
              <div className="h-20 bg-muted-foreground/10 rounded" /> {/* Widget content */}
            </div>
          ))}
        </div>
        
        {/* Recent activity skeleton - matches actual activity feed */}
        <div className="bg-muted rounded-lg animate-pulse p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="h-5 w-28 bg-muted-foreground/20 rounded" /> {/* "Recent Expenses" title */}
            <div className="h-10 w-20 bg-muted-foreground/20 rounded" /> {/* "View All" button */}
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between items-center py-1">
                <div className="space-y-1 flex-1">
                  <div className="h-4 w-40 bg-muted-foreground/20 rounded" /> {/* Transaction description */}
                  <div className="h-3 w-28 bg-muted-foreground/20 rounded" /> {/* Date + account */}
                </div>
                <div className="h-4 w-16 bg-muted-foreground/20 rounded" /> {/* Amount */}
              </div>
            ))}
          </div>
        </div>

        {/* Last updated skeleton */}
        <div className="text-center">
          <div className="h-3 w-32 bg-muted rounded animate-pulse mx-auto" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className={`w-full ${className || ''}`}>
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <div className="text-center space-y-2">
            <h2 className="text-lg font-semibold">Unable to Load Dashboard</h2>
            <p className="text-muted-foreground">{error}</p>
          </div>
          <Button onClick={handleRefresh} variant="outline" className="min-w-[44px] min-h-[44px]">
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!dashboardData) {
    return <EmptyDashboard userName={userName} />;
  }

  if (dashboardData.accountSummaries.length === 0) {
    return <EmptyDashboard userName={userName} />;
  }

  return (
    <div className={`space-y-4 ${className || ''}`}>
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-base text-muted-foreground">
            Your financial overview and quick actions
          </p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="default" 
            size="default"
            className="min-h-[44px]"
            aria-label="Quick add expense"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
          <Button 
            onClick={handleRefresh} 
            variant="outline" 
            size="default"
            disabled={isLoading}
            className="min-w-[44px] min-h-[44px]"
            title="Refresh dashboard data"
            aria-label="Refresh dashboard data"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards - Section Cards Layout */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Available Balance Card */}
        <Card className="@container/card bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-card border-blue-200/50 dark:border-blue-800/30">
          <CardHeader>
            <CardDescription>Available Balance</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-blue-600">
              {dashboardData && balanceVisible
                ? formatters.currency(dashboardData.totalBalance)
                : '••••••'
              }
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <IconTrendingUp />
                +8.2%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Growing steadily <IconTrendingUp className="size-4" />
            </div>
            <div className="text-muted-foreground">
              Across all active accounts
            </div>
          </CardFooter>
        </Card>

        {/* Income Card */}
        <Card className="@container/card bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-card border-green-200/50 dark:border-green-800/30">
          <CardHeader>
            <CardDescription>Total Income</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-green-500">
              ₱24,500
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <IconTrendingUp />
                +15.3%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Strong income growth <IconTrendingUp className="size-4" />
            </div>
            <div className="text-muted-foreground">
              This month&apos;s earnings
            </div>
          </CardFooter>
        </Card>

        {/* Expenses Card */}
        <Card className="@container/card bg-gradient-to-br from-red-50 to-white dark:from-red-950/20 dark:to-card border-red-200/50 dark:border-red-800/30">
          <CardHeader>
            <CardDescription>Total Expenses</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-red-500">
              ₱12,450
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <IconTrendingDown />
                -5.2%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Reduced spending <IconTrendingUp className="size-4" />
            </div>
            <div className="text-muted-foreground">
              Better budget control
            </div>
          </CardFooter>
        </Card>

        {/* Savings Balance Card */}
        <Card className="@container/card bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:to-card border-purple-200/50 dark:border-purple-800/30">
          <CardHeader>
            <CardDescription>Savings Balance</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl text-purple-600">
              ₱45,230
            </CardTitle>
            <CardAction>
              <Badge variant="outline">
                <IconTrendingUp />
                +12.7%
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Excellent progress <IconTrendingUp className="size-4" />
            </div>
            <div className="text-muted-foreground">
              Emergency fund growing
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Financial Overview Chart */}
      <FinancialChart />

      {/* Draggable Widget Cards */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={widgets.map(w => w.id)} strategy={rectSortingStrategy}>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {widgets.map((widget) => (
              <SortableWidget key={widget.id} widget={widget} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Recent Activity - Compact */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold">Recent Expenses</h2>
            <Button variant="ghost" size="default" className="min-h-[44px]" aria-label="View all expenses">
              View All
            </Button>
          </div>
          <div className="space-y-2">
            {dashboardData.recentActivity.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex justify-between items-center py-1">
                <div className="flex-1">
                  <p className="text-sm font-medium truncate">{transaction.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatters.date(transaction.date, { style: 'medium' })} • {transaction.accountName}
                  </p>
                </div>
                <div className={`text-sm font-medium ${
                  transaction.type === 'INCOME' ? 'text-green-500' : 'text-red-500'
                }`}>
                  {transaction.type === 'INCOME' ? '+' : '-'}
                  {formatters.currency(Math.abs(transaction.amount))}
                </div>
              </div>
            ))}
            {dashboardData.recentActivity.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No recent transactions
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Last Refresh Indicator */}
      <div className="text-center text-xs text-muted-foreground">
        Last updated {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
}
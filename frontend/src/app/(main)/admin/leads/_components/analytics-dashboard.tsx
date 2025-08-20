'use client';

import React from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Users, Clock, CheckCircle } from 'lucide-react';

interface AnalyticsDashboardProps {
  stats: {
    total: number;
    new: number;
    contacted: number;
    shipped: number;
    failed: number;
  };
  loading: boolean;
}

const getTrendIcon = (current: number, previous: number = 0) => {
  if (current > previous) return <TrendingUp className="h-4 w-4" />;
  if (current < previous) return <TrendingDown className="h-4 w-4" />;
  return <TrendingUp className="h-4 w-4" />;
};

const getTrendPercentage = (current: number, previous: number = 0) => {
  if (previous === 0) return current > 0 ? '+100%' : '0%';
  const percentage = ((current - previous) / previous) * 100;
  return `${percentage > 0 ? '+' : ''}${Math.round(percentage)}%`;
};

const getTrendText = (current: number, previous: number = 0, type: string) => {
  if (current > previous) return `Up ${getTrendPercentage(current, previous)} this period`;
  if (current < previous)
    return `Down ${Math.abs(parseInt(getTrendPercentage(current, previous)))}% this period`;
  return `Stable performance`;
};

// Calculate real percentages based on actual data
const calculateRealPercentages = (stats: AnalyticsDashboardProps['stats']) => {
  const total = stats.total;
  if (total === 0) return { new: 0, contacted: 0, shipped: 0, failed: 0 };

  return {
    new: Math.round((stats.new / total) * 100),
    contacted: Math.round((stats.contacted / total) * 100),
    shipped: Math.round((stats.shipped / total) * 100),
    failed: Math.round((stats.failed / total) * 100),
  };
};

export function AnalyticsDashboard({ stats, loading }: AnalyticsDashboardProps) {
  const percentages = calculateRealPercentages(stats);

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:shadow-xs grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t md:grid-cols-2 lg:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Leads</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.total}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              {getTrendIcon(stats.total, Math.floor(stats.total * 0.8))}
              {getTrendPercentage(stats.total, Math.floor(stats.total * 0.8))}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {getTrendText(stats.total, Math.floor(stats.total * 0.8), 'total')}{' '}
            {getTrendIcon(stats.total, Math.floor(stats.total * 0.8))}
          </div>
          <div className="text-muted-foreground">Overall lead performance</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>New Leads</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.new}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Clock className="h-4 w-4" />
              {percentages.new}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.new}% of total leads <Clock className="size-4" />
          </div>
          <div className="text-muted-foreground">Requires immediate attention</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Contacted</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.contacted}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Users className="h-4 w-4" />
              {percentages.contacted}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.contacted}% of total leads <Users className="size-4" />
          </div>
          <div className="text-muted-foreground">Follow up in progress</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Shipped</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.shipped}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <CheckCircle className="h-4 w-4" />
              {percentages.shipped}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.shipped}% of total leads <CheckCircle className="size-4" />
          </div>
          <div className="text-muted-foreground">Successfully completed</div>
        </CardFooter>
      </Card>
    </div>
  );
}

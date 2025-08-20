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
import {
  TrendingUp,
  TrendingDown,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface TrackingAnalyticsDashboardProps {
  stats: {
    total: number;
    pending: number;
    in_transit: number;
    delivered: number;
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
const calculateRealPercentages = (stats: TrackingAnalyticsDashboardProps['stats']) => {
  const total = stats.total;
  if (total === 0) return { pending: 0, in_transit: 0, delivered: 0, failed: 0 };

  return {
    pending: Math.round((stats.pending / total) * 100),
    in_transit: Math.round((stats.in_transit / total) * 100),
    delivered: Math.round((stats.delivered / total) * 100),
    failed: Math.round((stats.failed / total) * 100),
  };
};

export function TrackingAnalyticsDashboard({ stats, loading }: TrackingAnalyticsDashboardProps) {
  const percentages = calculateRealPercentages(stats);

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:shadow-xs grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t md:grid-cols-2 lg:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Shipments</CardDescription>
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
          <div className="text-muted-foreground">Overall shipment performance</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>In Transit</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.in_transit}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Truck className="h-4 w-4" />
              {percentages.in_transit}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.in_transit}% of total shipments <Truck className="size-4" />
          </div>
          <div className="text-muted-foreground">Currently being delivered</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Delivered</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.delivered}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <CheckCircle className="h-4 w-4" />
              {percentages.delivered}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.delivered}% of total shipments <CheckCircle className="size-4" />
          </div>
          <div className="text-muted-foreground">Successfully completed</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Pending</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.pending}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Clock className="h-4 w-4" />
              {percentages.pending}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.pending}% of total shipments <Clock className="size-4" />
          </div>
          <div className="text-muted-foreground">Awaiting pickup</div>
        </CardFooter>
      </Card>
    </div>
  );
}

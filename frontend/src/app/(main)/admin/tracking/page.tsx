'use client';

import React, { useEffect, useState } from 'react';
import { Plus, AlertCircle, TrendingUp, Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from '@/components/data-table/data-table';
import { DataTablePagination } from '@/components/data-table/data-table-pagination';
import { useDataTableInstance } from '@/hooks/use-data-table-instance';
import { trackingColumns } from './_components/tracking-columns';
import { CreateTrackingDialog } from './_components/create-tracking-dialog';
import { EditTrackingDialog } from './_components/edit-tracking-dialog';
import { DeleteTrackingDialog } from './_components/delete-tracking-dialog';
import { TrackingAnalyticsDashboard } from './_components/tracking-analytics-dashboard';
import { useSessionStore } from '@/stores/session-store';
import type { ShipmentTracking } from '@/lib/shipping';

// Mock data for now - will be replaced with actual API calls
const mockTrackingData: ShipmentTracking[] = [
  {
    $id: '1',
    trackingNumber: '9400100000000000000000',
    carrier: 'usps',
    userId: 'user1',
    status: 'in_transit',
    eta: '2024-01-15T10:00:00Z',
    serviceLevel: 'Priority Mail',
    addressFrom: {
      name: 'John Doe',
      company: 'ABC Company',
      street1: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001',
      country: 'US',
    },
    addressTo: {
      name: 'Jane Smith',
      company: 'XYZ Corp',
      street1: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zip: '90210',
      country: 'US',
    },
    trackingHistory: [
      {
        status: 'in_transit',
        status_details: 'Package in transit to next facility',
        location: { city: 'New York', state: 'NY', zip: '10001', country: 'US' },
        timestamp: '2024-01-13T14:30:00Z',
        description: 'Package picked up by carrier',
      },
      {
        status: 'picked_up',
        status_details: 'Package picked up by carrier',
        location: { city: 'New York', state: 'NY', zip: '10001', country: 'US' },
        timestamp: '2024-01-12T09:15:00Z',
        description: 'Package picked up by carrier',
      },
    ],
    lastUpdated: '2024-01-13T14:30:00Z',
    createdAt: '2024-01-12T09:00:00Z',
    updatedAt: '2024-01-13T14:30:00Z',
  },
  {
    $id: '2',
    trackingNumber: '1Z999AA10123456784',
    carrier: 'ups',
    userId: 'user1',
    status: 'delivered',
    eta: '2024-01-14T16:00:00Z',
    serviceLevel: 'Ground',
    addressFrom: {
      name: 'Bob Johnson',
      company: 'Tech Solutions',
      street1: '789 Tech Blvd',
      city: 'San Francisco',
      state: 'CA',
      zip: '94102',
      country: 'US',
    },
    addressTo: {
      name: 'Alice Brown',
      company: 'Design Studio',
      street1: '321 Creative St',
      city: 'Chicago',
      state: 'IL',
      zip: '60601',
      country: 'US',
    },
    trackingHistory: [
      {
        status: 'delivered',
        status_details: 'Package delivered to recipient',
        location: { city: 'Chicago', state: 'IL', zip: '60601', country: 'US' },
        timestamp: '2024-01-14T15:45:00Z',
        description: 'Package delivered to recipient',
      },
      {
        status: 'out_for_delivery',
        status_details: 'Package out for delivery',
        location: { city: 'Chicago', state: 'IL', zip: '60601', country: 'US' },
        timestamp: '2024-01-14T08:30:00Z',
        description: 'Package out for delivery',
      },
    ],
    lastUpdated: '2024-01-14T15:45:00Z',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-14T15:45:00Z',
  },
];

export default function AdminTrackingPage() {
  const router = useRouter();

  // State
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTracking, setEditingTracking] = useState<ShipmentTracking | null>(null);
  const [deletingTracking, setDeletingTracking] = useState<ShipmentTracking | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [carrierFilter, setCarrierFilter] = useState('all');
  const [trackingRecords, setTrackingRecords] = useState<ShipmentTracking[]>(mockTrackingData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Store hooks
  const { userId } = useSessionStore();

  // Handle view tracking
  function handleViewTracking(tracking: ShipmentTracking) {
    if (tracking && tracking.$id) {
      router.push(`/admin/tracking/${tracking.$id}`);
    }
  }

  // Handle refresh
  const handleRefresh = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Tracking records refreshed successfully!');
    } catch (error) {
      toast.error('Failed to refresh tracking records', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter tracking records based on status
  const filteredTracking = React.useMemo(() => {
    let filtered = trackingRecords;

    if (statusFilter !== 'all') {
      filtered = filtered.filter((tracking) => tracking.status === statusFilter);
    }

    if (carrierFilter !== 'all') {
      filtered = filtered.filter((tracking) => tracking.carrier === carrierFilter);
    }

    return filtered;
  }, [trackingRecords, statusFilter, carrierFilter]);

  // Search tracking records
  const searchedTracking = React.useMemo(() => {
    if (!searchTerm) return filteredTracking;
    const term = searchTerm.toLowerCase();
    return filteredTracking.filter(
      (tracking) =>
        tracking.trackingNumber.toLowerCase().includes(term) ||
        tracking.addressTo.name.toLowerCase().includes(term) ||
        tracking.addressTo.city.toLowerCase().includes(term),
    );
  }, [filteredTracking, searchTerm]);

  // Calculate stats
  const stats = React.useMemo(() => {
    const counts = trackingRecords.reduce(
      (acc, tracking) => {
        acc[tracking.status] = (acc[tracking.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      total: trackingRecords.length,
      pending: counts.pending || 0,
      in_transit: counts.in_transit || 0,
      delivered: counts.delivered || 0,
      failed: counts.failed || 0,
    };
  }, [trackingRecords]);

  // Handle tab change
  const handleTabChange = (value: string) => {
    setStatusFilter(value === 'all-tracking' ? 'all' : value);
  };

  // Data table setup
  const table = useDataTableInstance({
    data: searchedTracking,
    columns: trackingColumns({
      onEdit: setEditingTracking,
      onDelete: setDeletingTracking,
      onView: handleViewTracking,
    }),
    getRowId: (row) => row.$id ?? Math.random().toString(),
  });

  // Loading state
  if (loading && trackingRecords.length === 0) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
            <p className="text-muted-foreground">Loading tracking records...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && trackingRecords.length === 0) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="text-destructive mx-auto mb-4 h-8 w-8" />
            <h3 className="mb-2 text-lg font-semibold">Failed to load tracking records</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={handleRefresh} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Analytics Dashboard */}
      <TrackingAnalyticsDashboard stats={stats} loading={loading} />

      {/* Main Content */}
      <Tabs
        defaultValue="all-tracking"
        value={statusFilter === 'all' ? 'all-tracking' : statusFilter}
        onValueChange={handleTabChange}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all-tracking">All Tracking ({stats.total})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
            <TabsTrigger value="in_transit">In Transit ({stats.in_transit})</TabsTrigger>
            <TabsTrigger value="delivered">Delivered ({stats.delivered})</TabsTrigger>
            <TabsTrigger value="failed">Failed ({stats.failed})</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <div className="border-primary h-4 w-4 rounded-full border-2 border-t-transparent" />
              <span className="ml-2 hidden lg:inline">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsCreateDialogOpen(true)}>
              <Plus />
              <span className="hidden lg:inline">Add Tracking</span>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by tracking number, recipient, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={carrierFilter} onValueChange={setCarrierFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Carriers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Carriers</SelectItem>
              <SelectItem value="usps">USPS</SelectItem>
              <SelectItem value="fedex">FedEx</SelectItem>
              <SelectItem value="ups">UPS</SelectItem>
              <SelectItem value="dhl">DHL</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Data Table */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border">
            <DataTable
              table={table}
              columns={trackingColumns({
                onEdit: setEditingTracking,
                onDelete: setDeletingTracking,
                onView: handleViewTracking,
              })}
            />
          </div>
          <DataTablePagination table={table} />
        </div>
      </Tabs>

      {/* Dialogs */}
      <CreateTrackingDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onTrackingCreated={(trackingData: any) => {
          // TODO: Implement tracking creation

          setIsCreateDialogOpen(false);
          toast.success('Tracking record created successfully!');
        }}
      />

      {editingTracking && (
        <EditTrackingDialog
          tracking={editingTracking}
          open={!!editingTracking}
          onOpenChange={(open: boolean) => !open && setEditingTracking(null)}
          onTrackingUpdated={(id: string, trackingData: any) => {
            // TODO: Implement tracking update

            setEditingTracking(null);
            toast.success('Tracking record updated successfully!');
          }}
        />
      )}

      {deletingTracking && (
        <DeleteTrackingDialog
          tracking={deletingTracking}
          open={!!deletingTracking}
          onOpenChange={(open: boolean) => !open && setDeletingTracking(null)}
          onTrackingDeleted={(trackingId: string) => {
            // TODO: Implement tracking deletion

            setDeletingTracking(null);
            toast.success('Tracking record deleted successfully!');
          }}
        />
      )}
    </div>
  );
}

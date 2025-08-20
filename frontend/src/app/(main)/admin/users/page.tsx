'use client';

import React, { useEffect, useState } from 'react';
import {
  Trash2,
  AlertCircle,
  Users,
  UserX,
  AlertTriangle,
  Loader2,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  MoreHorizontal,
  Edit,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardAction,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable } from '@/components/data-table/data-table';
import { DataTablePagination } from '@/components/data-table/data-table-pagination';
import { useDataTableInstance } from '@/hooks/use-data-table-instance';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { ColumnDef } from '@tanstack/react-table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useSessionStore } from '@/stores/session-store';

interface CustomerUser {
  userId: string;
  email: string;
  name: string;
  country: string;
  createdAt: string;
  status: string;
}

interface DeleteUserDialogProps {
  user: CustomerUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete: (userId: string) => Promise<void>;
}

function DeleteUserDialog({ user, open, onOpenChange, onConfirmDelete }: DeleteUserDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionPreview, setDeletionPreview] = useState<any>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Load deletion preview when dialog opens
  useEffect(() => {
    if (open && user) {
      loadDeletionPreview();
    }
  }, [open, user]);

  const loadDeletionPreview = async () => {
    if (!user) return;

    try {
      setLoadingPreview(true);
      const response = await fetch(`/api/users/${user.userId}/preview`);
      if (response.ok) {
        const data = await response.json();
        setDeletionPreview(data.preview);
      }
    } catch (error) {
      console.error('Error loading deletion preview:', error);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleDelete = async () => {
    if (!user) return;

    try {
      setIsDeleting(true);
      await onConfirmDelete(user.userId);
      onOpenChange(false);
    } catch (error) {
      console.error('Error deleting user:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!user) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Delete Customer Account
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action will permanently delete the customer account and all associated data
            including:
            <br />
            • All leads created by this customer
            <br />
            • All tracking records owned by this customer
            <br />
            • All notifications for this customer
            <br />
            • Team memberships
            <br />
            <br />
            <strong>This action cannot be undone.</strong>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="bg-muted rounded-lg p-4">
          <div className="mb-4 flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src="" />
              <AvatarFallback>
                {user.name?.charAt(0)?.toUpperCase() || user.email.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{user.name || 'No name'}</div>
              <div className="text-muted-foreground text-sm">{user.email}</div>
              <Badge variant="secondary" className="mt-1">
                {user.status}
              </Badge>
            </div>
          </div>

          {/* Deletion Preview */}
          {loadingPreview ? (
            <div className="flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading deletion preview...
            </div>
          ) : deletionPreview ? (
            <div className="space-y-2">
              <div className="text-sm font-medium text-red-600">Data that will be deleted:</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between">
                  <span>Leads:</span>
                  <span className="font-medium">{deletionPreview.leads}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tracking Records:</span>
                  <span className="font-medium">{deletionPreview.trackingRecords}</span>
                </div>
                <div className="flex justify-between">
                  <span>Notifications:</span>
                  <span className="font-medium">{deletionPreview.notifications}</span>
                </div>
                <div className="flex justify-between">
                  <span>Team Memberships:</span>
                  <span className="font-medium">{deletionPreview.teams}</span>
                </div>
              </div>
              {deletionPreview.errors.length > 0 && (
                <div className="text-xs text-red-500">
                  Some data could not be counted: {deletionPreview.errors.join(', ')}
                </div>
              )}
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">Unable to load deletion preview</div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Customer
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Analytics Dashboard Component
interface AnalyticsDashboardProps {
  stats: {
    total: number;
    active: number;
    inactive: number;
  };
  loading: boolean;
  adminCountry: string;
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

const calculateRealPercentages = (stats: AnalyticsDashboardProps['stats']) => {
  const total = stats.total;
  if (total === 0) return { active: 0, inactive: 0 };

  return {
    active: Math.round((stats.active / total) * 100),
    inactive: Math.round((stats.inactive / total) * 100),
  };
};

function AnalyticsDashboard({ stats, loading, adminCountry }: AnalyticsDashboardProps) {
  const percentages = calculateRealPercentages(stats);

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:shadow-xs grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t md:grid-cols-2 lg:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Customers</CardDescription>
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
          <div className="text-muted-foreground">Overall customer performance</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Active Customers</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.active}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <CheckCircle className="h-4 w-4" />
              {percentages.active}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.active}% of total customers <CheckCircle className="size-4" />
          </div>
          <div className="text-muted-foreground">Currently active accounts</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Inactive Customers</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.inactive}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Clock className="h-4 w-4" />
              {percentages.inactive}%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {percentages.inactive}% of total customers <Clock className="size-4" />
          </div>
          <div className="text-muted-foreground">Requires attention</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Country</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : adminCountry}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Users className="h-4 w-4" />
              Region
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Admin region <Users className="size-4" />
          </div>
          <div className="text-muted-foreground">Geographic coverage</div>
        </CardFooter>
      </Card>
    </div>
  );
}

// Customer Columns
interface CustomerColumnsProps {
  onDelete: (customer: CustomerUser) => void;
  onView: (customer: CustomerUser) => void;
}

const customerColumns = ({ onDelete, onView }: CustomerColumnsProps): ColumnDef<CustomerUser>[] => [
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src="" />
          <AvatarFallback>
            {row.original.name?.charAt(0)?.toUpperCase() ||
              row.original.email.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="font-medium">{row.original.name || 'No name'}</div>
          <div className="text-muted-foreground text-sm">{row.original.email}</div>
        </div>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => {
      const status = row.original.status;
      const getStatusColor = (status: string) => {
        switch (status) {
          case 'active':
            return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
          case 'inactive':
            return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
          default:
            return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100';
        }
      };

      return <Badge className={`${getStatusColor(status)}`}>{status}</Badge>;
    },
    enableSorting: false,
  },
  {
    accessorKey: 'country',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Country" />,
    cell: ({ row }) => <Badge variant="secondary">{row.original.country}</Badge>,
    enableSorting: false,
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Joined" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {new Date(row.original.createdAt).toLocaleDateString()}
      </span>
    ),
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onView(row.original)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onDelete(row.original)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    enableSorting: false,
  },
];

export default function UsersPage() {
  const router = useRouter();
  const { userId } = useSessionStore();

  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingUser, setDeletingUser] = useState<CustomerUser | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [adminCountry, setAdminCountry] = useState<string>('');

  // Fetch customer users
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/users/admins');
      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const data = await response.json();
      setCustomers(data.customers ?? []);
      setAdminCountry(data.adminCountry ?? '');
    } catch (error) {
      console.error('Error fetching customers:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  // Delete user with cascade deletion
  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error ?? 'Failed to delete customer');
      }

      const result = await response.json();

      toast.success('Customer deleted successfully', {
        description: `Deleted ${result.deletedData.leads} leads, ${result.deletedData.trackingRecords} tracking records, and ${result.deletedData.notifications} notifications.`,
      });

      // Refresh the customers list
      await fetchCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
      toast.error('Failed to delete customer', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
      throw error;
    }
  };

  // Handle view button click
  const handleViewClick = (user: CustomerUser) => {
    router.push(`/admin/users/${user.userId}`);
  };

  // Handle delete button click
  const handleDeleteClick = (user: CustomerUser) => {
    setDeletingUser(user);
    setShowDeleteDialog(true);
  };

  // Handle refresh
  const handleRefresh = async () => {
    try {
      await fetchCustomers();
      toast.success('Customers refreshed successfully!');
    } catch (error) {
      toast.error('Failed to refresh customers', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    }
  };

  // Filter customers based on status
  const filteredCustomers = React.useMemo(() => {
    if (statusFilter === 'all') return customers;
    return customers.filter((customer) => customer.status === statusFilter);
  }, [customers, statusFilter]);

  // Handle tab change
  const handleTabChange = (value: string) => {
    setStatusFilter(value === 'all-customers' ? 'all' : value);
  };

  // Search customers
  const searchedCustomers = React.useMemo(() => {
    if (!searchTerm) return filteredCustomers;
    const term = searchTerm.toLowerCase();
    return filteredCustomers.filter(
      (customer) =>
        customer.name?.toLowerCase().includes(term) ||
        customer.email.toLowerCase().includes(term) ||
        customer.status.toLowerCase().includes(term),
    );
  }, [filteredCustomers, searchTerm]);

  // Calculate stats
  const stats = React.useMemo(() => {
    const counts = customers.reduce(
      (acc, customer) => {
        acc[customer.status] = (acc[customer.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      total: customers.length,
      active: counts.active || 0,
      inactive: counts.inactive || 0,
    };
  }, [customers]);

  // Data table setup
  const table = useDataTableInstance({
    data: searchedCustomers,
    columns: customerColumns({
      onDelete: handleDeleteClick,
      onView: handleViewClick,
    }),
    getRowId: (row) => row.userId ?? Math.random().toString(),
  });

  // Fetch customers on mount
  useEffect(() => {
    if (userId) {
      fetchCustomers();
    }
  }, [userId]);

  // Show error notifications
  useEffect(() => {
    if (error) {
      toast.error('Failed to load customers', {
        description: error,
      });
    }
  }, [error]);

  // Loading state
  if (loading && customers.length === 0) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
            <p className="text-muted-foreground">Loading customers...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && customers.length === 0) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="text-destructive mx-auto mb-4 h-8 w-8" />
            <h3 className="mb-2 text-lg font-semibold">Failed to load customers</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => fetchCustomers()} variant="outline">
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
      <AnalyticsDashboard stats={stats} loading={loading} adminCountry={adminCountry} />

      {/* Main Content */}
      <Tabs
        defaultValue="all-customers"
        value={statusFilter === 'all' ? 'all-customers' : statusFilter}
        onValueChange={handleTabChange}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all-customers">All Customers ({stats.total})</TabsTrigger>
            <TabsTrigger value="active">Active ({stats.active})</TabsTrigger>
            <TabsTrigger value="inactive">Inactive ({stats.inactive})</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <div className="border-primary h-4 w-4 rounded-full border-2 border-t-transparent" />
              <span className="ml-2 hidden lg:inline">Refresh</span>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by customer name, email, or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border">
            <DataTable
              table={table}
              columns={customerColumns({
                onDelete: handleDeleteClick,
                onView: handleViewClick,
              })}
            />
          </div>
          <DataTablePagination table={table} />
        </div>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <DeleteUserDialog
        user={deletingUser}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirmDelete={handleDeleteUser}
      />
    </div>
  );
}

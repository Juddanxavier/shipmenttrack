'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building,
  Users,
  Package,
  Truck,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Trash2,
  Edit,
  Eye,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  Weight,
  Globe,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { useSessionStore } from '@/stores/session-store';
import type { Lead } from '@/lib/leads';
import type { ShipmentTracking } from '@/lib/shipping';

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

interface UserDetails {
  $id: string;
  email: string;
  name?: string;
  phone?: string;
  status: boolean;
  registration: string;
  emailVerification: boolean;
  phoneVerification: boolean;
  teamMemberships: TeamMembership[];
}

interface TeamMembership {
  $id: string;
  teamId: string;
  roles: string[];
  joined: string;
}

interface UserActivity {
  $id: string;
  type: 'lead_created' | 'lead_updated' | 'tracking_added' | 'login' | 'profile_updated';
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

interface UserStats {
  totalLeads: number;
  activeLeads: number;
  totalTracking: number;
  activeTracking: number;
  teamMemberships: number;
  lastActivity: string;
}

// ============================================================================
// PAGINATION COMPONENT
// ============================================================================

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
}

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
}: PaginationProps) {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <div className="text-muted-foreground text-sm">
        Showing {startItem} to {endItem} of {totalItems} results
      </div>
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {getPageNumbers().map((page, index) => (
          <Button
            key={index}
            variant={page === currentPage ? 'default' : 'outline'}
            size="sm"
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={page === '...'}
            className={page === '...' ? 'cursor-default' : ''}
          >
            {page}
          </Button>
        ))}

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// ANALYTICS DASHBOARD COMPONENT
// ============================================================================

interface AnalyticsDashboardProps {
  stats: UserStats | null;
  loading: boolean;
}

function AnalyticsDashboard({ stats, loading }: AnalyticsDashboardProps) {
  if (!stats) return null;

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

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:shadow-xs grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t md:grid-cols-2 lg:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Leads</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.totalLeads}
          </CardTitle>
          <CardContent className="p-0">
            <Badge variant="outline">
              {getTrendIcon(stats.totalLeads, Math.floor(stats.totalLeads * 0.8))}
              {getTrendPercentage(stats.totalLeads, Math.floor(stats.totalLeads * 0.8))}
            </Badge>
          </CardContent>
        </CardHeader>
        <CardContent className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {stats.activeLeads} active leads
          </div>
          <div className="text-muted-foreground">Overall lead performance</div>
        </CardContent>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Tracking Records</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.totalTracking}
          </CardTitle>
          <CardContent className="p-0">
            <Badge variant="outline">
              <Truck className="h-4 w-4" />
              {stats.activeTracking} active
            </Badge>
          </CardContent>
        </CardHeader>
        <CardContent className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {stats.activeTracking} active tracking records
          </div>
          <div className="text-muted-foreground">Shipment tracking activity</div>
        </CardContent>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Team Memberships</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading ? '...' : stats.teamMemberships}
          </CardTitle>
          <CardContent className="p-0">
            <Badge variant="outline">
              <Users className="h-4 w-4" />
              Active
            </Badge>
          </CardContent>
        </CardHeader>
        <CardContent className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">Active team memberships</div>
          <div className="text-muted-foreground">User access levels</div>
        </CardContent>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Last Activity</CardDescription>
          <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
            {loading
              ? '...'
              : stats.lastActivity
                ? format(new Date(stats.lastActivity), 'MMM dd')
                : 'N/A'}
          </CardTitle>
          <CardContent className="p-0">
            <Badge variant="outline">
              <Activity className="h-4 w-4" />
              {stats.lastActivity ? format(new Date(stats.lastActivity), 'HH:mm') : 'None'}
            </Badge>
          </CardContent>
        </CardHeader>
        <CardContent className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">Recent user activity</div>
          <div className="text-muted-foreground">User engagement</div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// GRID/LIST COMPONENTS
// ============================================================================

// Lead Card Component
function LeadCard({ lead }: { lead: Lead }) {
  const statusColors = {
    new: 'bg-blue-100 text-blue-800',
    contacted: 'bg-yellow-100 text-yellow-800',
    quoted: 'bg-purple-100 text-purple-800',
    confirmed: 'bg-green-100 text-green-800',
    shipped: 'bg-orange-100 text-orange-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{lead.customerName}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {lead.customerEmail}
            </CardDescription>
          </div>
          <Badge className={statusColors[lead.status] ?? 'bg-gray-100 text-gray-800'}>
            {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Globe className="text-muted-foreground h-4 w-4" />
            <span className="font-medium">Route:</span>
            <span>
              {lead.originCountry} → {lead.destinationCountry}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Weight className="text-muted-foreground h-4 w-4" />
            <span className="font-medium">Weight:</span>
            <span>
              {lead.weight} {lead.weightUnit}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between border-t pt-2">
          <div className="text-muted-foreground text-sm">
            Created {format(new Date(lead.createdAt), 'MMM dd, yyyy')}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(`/admin/leads/${lead.$id}`, '_blank')}
          >
            <Eye className="h-4 w-4" />
            <span className="ml-1">View</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Tracking Card Component
function TrackingCard({ tracking }: { tracking: ShipmentTracking }) {
  const statusColors = {
    in_transit: 'bg-blue-100 text-blue-800',
    delivered: 'bg-green-100 text-green-800',
    out_for_delivery: 'bg-orange-100 text-orange-800',
    pending: 'bg-yellow-100 text-yellow-800',
    exception: 'bg-red-100 text-red-800',
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="font-mono text-lg">{tracking.trackingNumber}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              {tracking.carrier.toUpperCase()} - {tracking.serviceLevel}
            </CardDescription>
          </div>
          <Badge className={statusColors[tracking.status] ?? 'bg-gray-100 text-gray-800'}>
            {tracking.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="text-muted-foreground h-4 w-4" />
            <span className="font-medium">ETA:</span>
            <span>{tracking.eta ? format(new Date(tracking.eta), 'MMM dd, yyyy') : 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="text-muted-foreground h-4 w-4" />
            <span className="font-medium">Updated:</span>
            <span>{format(new Date(tracking.lastUpdated), 'MMM dd, HH:mm')}</span>
          </div>
        </div>
        <div className="flex items-center justify-between border-t pt-2">
          <div className="text-muted-foreground text-sm">
            Last updated {format(new Date(tracking.lastUpdated), 'MMM dd, yyyy')}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(`/tracking/${tracking.$id}`, '_blank')}
          >
            <Eye className="h-4 w-4" />
            <span className="ml-1">Track</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Activity Item Component
function ActivityItem({ activity }: { activity: UserActivity }) {
  const typeIcons = {
    lead_created: Package,
    lead_updated: Edit,
    tracking_added: Truck,
    login: User,
    profile_updated: Edit,
  };
  const Icon = typeIcons[activity.type] || Activity;

  return (
    <div className="hover:bg-muted/50 flex items-start gap-4 rounded-lg border p-4 transition-colors">
      <div className="flex-shrink-0">
        <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
          <Icon className="text-primary h-5 w-5" />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">{activity.description}</p>
          <span className="text-muted-foreground text-xs">
            {format(new Date(activity.timestamp), 'MMM dd, HH:mm')}
          </span>
        </div>
        <p className="text-muted-foreground mt-1 text-xs">
          {activity.type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function UserDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useSessionStore();
  const userId = params.id as string;

  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [trackingRecords, setTrackingRecords] = useState<ShipmentTracking[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [leadsPage, setLeadsPage] = useState(1);
  const [trackingPage, setTrackingPage] = useState(1);
  const [activitiesPage, setActivitiesPage] = useState(1);
  const itemsPerPage = 9; // 3x3 grid

  // Fetch user data
  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch user details
      const userResponse = await fetch(`/api/users/${userId}`);
      if (!userResponse.ok) {
        throw new Error('Failed to fetch user details');
      }
      const userData = await userResponse.json();
      setUserDetails(userData);

      // Fetch user stats
      const statsResponse = await fetch(`/api/users/${userId}/stats`);
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setUserStats(statsData);
      }

      // Fetch user leads
      const leadsResponse = await fetch(`/api/users/${userId}/leads`);
      if (leadsResponse.ok) {
        const leadsData = await leadsResponse.json();
        setLeads(leadsData.leads ?? []);
      }

      // Fetch user tracking records
      const trackingResponse = await fetch(`/api/users/${userId}/tracking`);
      if (trackingResponse.ok) {
        const trackingData = await trackingResponse.json();
        setTrackingRecords(trackingData.tracking ?? []);
      }

      // Fetch user activities
      const activitiesResponse = await fetch(`/api/users/${userId}/activities`);
      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData.activities ?? []);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch user data');
      toast.error('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  // Handle user deletion
  const handleDeleteUser = async () => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error ?? 'Failed to delete user');
      }

      toast.success('User deleted successfully');
      router.push('/admin/users');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete user');
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    try {
      await fetchUserData();
      toast.success('User data refreshed successfully!');
    } catch (error) {
      toast.error('Failed to refresh user data', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    }
  };

  // Pagination calculations
  const leadsTotalPages = Math.ceil(leads.length / itemsPerPage);
  const trackingTotalPages = Math.ceil(trackingRecords.length / itemsPerPage);
  const activitiesTotalPages = Math.ceil(activities.length / itemsPerPage);

  const paginatedLeads = leads.slice((leadsPage - 1) * itemsPerPage, leadsPage * itemsPerPage);
  const paginatedTracking = trackingRecords.slice(
    (trackingPage - 1) * itemsPerPage,
    trackingPage * itemsPerPage,
  );
  const paginatedActivities = activities.slice(
    (activitiesPage - 1) * itemsPerPage,
    activitiesPage * itemsPerPage,
  );

  // Loading state
  if (loading && !userDetails) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
            <p className="text-muted-foreground">Loading user details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !userDetails) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertTriangle className="text-destructive mx-auto mb-4 h-8 w-8" />
            <h3 className="mb-2 text-lg font-semibold">Failed to load user details</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => fetchUserData()} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!userDetails) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertTriangle className="text-destructive mx-auto mb-4 h-8 w-8" />
            <h3 className="mb-2 text-lg font-semibold">User not found</h3>
            <p className="text-muted-foreground mb-4">The requested user could not be found.</p>
            <Button onClick={() => router.push('/admin/users')} variant="outline">
              Back to Users
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">User Details</h1>
            <p className="text-muted-foreground">Manage user information and activities</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <div className="border-primary h-4 w-4 rounded-full border-2 border-t-transparent" />
            <span className="ml-2 hidden lg:inline">Refresh</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/admin/users/${userId}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit User
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDeleteUser}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete User
          </Button>
        </div>
      </div>

      {/* Analytics Dashboard */}
      <AnalyticsDashboard stats={userStats} loading={loading} />

      {/* User Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            User Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Mail className="text-muted-foreground h-4 w-4" />
                <span className="font-medium">Email:</span>
                <span>{userDetails.email}</span>
                {userDetails.emailVerification && (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                )}
              </div>

              {userDetails.name && (
                <div className="flex items-center gap-2">
                  <User className="text-muted-foreground h-4 w-4" />
                  <span className="font-medium">Name:</span>
                  <span>{userDetails.name}</span>
                </div>
              )}

              {userDetails.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="text-muted-foreground h-4 w-4" />
                  <span className="font-medium">Phone:</span>
                  <span>{userDetails.phone}</span>
                  {userDetails.phoneVerification && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="text-muted-foreground h-4 w-4" />
                <span className="font-medium">Registered:</span>
                <span>{format(new Date(userDetails.registration), 'MMM dd, yyyy')}</span>
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle className="text-muted-foreground h-4 w-4" />
                <span className="font-medium">Status:</span>
                <Badge variant={userDetails.status ? 'default' : 'secondary'}>
                  {userDetails.status ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Building className="text-muted-foreground h-4 w-4" />
                <span className="font-medium">Teams:</span>
                <div className="flex gap-1">
                  {userDetails.teamMemberships.map((membership) => (
                    <Badge key={membership.$id} variant="outline">
                      {membership.teamId}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="leads" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="leads" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Leads ({leads.length})
            </TabsTrigger>
            <TabsTrigger value="tracking" className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Tracking ({trackingRecords.length})
            </TabsTrigger>
            <TabsTrigger value="activities" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Activities ({activities.length})
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="leads" className="space-y-4">
          {leads.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="text-muted-foreground mb-4 h-12 w-12" />
                <h3 className="mb-2 text-lg font-semibold">No leads found</h3>
                <p className="text-muted-foreground text-center">
                  This user hasn't created or been assigned any leads yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {paginatedLeads.map((lead) => (
                  <LeadCard key={lead.$id} lead={lead} />
                ))}
              </div>
              <Pagination
                currentPage={leadsPage}
                totalPages={leadsTotalPages}
                onPageChange={setLeadsPage}
                totalItems={leads.length}
                itemsPerPage={itemsPerPage}
              />
            </>
          )}
        </TabsContent>

        <TabsContent value="tracking" className="space-y-4">
          {trackingRecords.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Truck className="text-muted-foreground mb-4 h-12 w-12" />
                <h3 className="mb-2 text-lg font-semibold">No tracking records found</h3>
                <p className="text-muted-foreground text-center">
                  This user hasn't created any tracking records yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {paginatedTracking.map((tracking) => (
                  <TrackingCard key={tracking.$id} tracking={tracking} />
                ))}
              </div>
              <Pagination
                currentPage={trackingPage}
                totalPages={trackingTotalPages}
                onPageChange={setTrackingPage}
                totalItems={trackingRecords.length}
                itemsPerPage={itemsPerPage}
              />
            </>
          )}
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          {activities.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Activity className="text-muted-foreground mb-4 h-12 w-12" />
                <h3 className="mb-2 text-lg font-semibold">No activities found</h3>
                <p className="text-muted-foreground text-center">
                  No recent activities found for this user.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-3">
                {paginatedActivities.map((activity) => (
                  <ActivityItem key={activity.$id} activity={activity} />
                ))}
              </div>
              <Pagination
                currentPage={activitiesPage}
                totalPages={activitiesTotalPages}
                onPageChange={setActivitiesPage}
                totalItems={activities.length}
                itemsPerPage={itemsPerPage}
              />
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

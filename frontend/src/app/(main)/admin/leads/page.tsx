'use client';

import React, { useEffect, useState } from 'react';
import { Plus, AlertCircle, TrendingUp } from 'lucide-react';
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
import { leadsColumns } from './_components/leads-columns';
import { CreateLeadDialog } from './_components/create-lead-dialog';
import { EditLeadDialog } from './_components/edit-lead-dialog';
import { DeleteLeadDialog } from './_components/delete-lead-dialog';
import { AnalyticsDashboard } from './_components/analytics-dashboard';
import { useLeadsStore } from '@/stores/leads-store';
import { useSessionStore } from '@/stores/session-store';
import type { Lead } from '@/lib/leads';
import { useNotificationSender } from '@/hooks/use-notifications-simple';
import { sendCustomerNotification } from './_components/send-customer-notification';

export default function LeadsPage() {
  const router = useRouter();

  // State
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Store hooks
  const { leads, loading, error, fetchLeads, createLead, updateLead, deleteLead, clearError } =
    useLeadsStore();
  const { userId } = useSessionStore();
  const { sendNotification } = useNotificationSender();

  // Handle view lead
  function handleViewLead(lead: Lead) {
    if (lead && lead.$id) {
      router.push(`/admin/leads/${lead.$id}`);
    }
  }

  // Fetch leads on mount
  useEffect(() => {
    if (userId) {
      fetchLeads();
    }
  }, [userId, fetchLeads]);

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Show error notifications
  useEffect(() => {
    if (error) {
      toast.error('Failed to load leads', {
        description: error,
      });
    }
  }, [error]);

  // Handle lead creation
  const handleLeadCreated = async (newLead: Lead) => {
    try {
      setIsCreateDialogOpen(false);
      toast.success('Lead created successfully!');

      // Refresh the leads table to show the new lead
      await fetchLeads();

      // Send test notification to verify system is working
      if (userId) {
        try {
          await sendNotification({
            userId,
            title: 'Lead Created Successfully',
            message: `New lead created for ${newLead.customerName} from ${newLead.originCountry} to ${newLead.destinationCountry}`,
            type: 'lead',
            priority: 'medium',
            data: {
              leadId: newLead.$id,
              customerName: newLead.customerName,
              customerEmail: newLead.customerEmail,
            },
          });
          console.log('✅ Test notification sent successfully');

          // Trigger a custom event to refresh notifications
          window.dispatchEvent(new CustomEvent('notification-created'));
        } catch (error) {
          console.error('❌ Failed to send test notification:', error);
        }
      }

      // Send notification to customer
      await sendCustomerNotification(newLead.customerEmail, {
        title: 'Your Shipment Request Received',
        message: `Thank you! We've received your shipment request from ${newLead.originCountry} to ${newLead.destinationCountry}. We'll contact you soon.`,
        type: 'lead',
        priority: 'medium',
        data: {
          leadId: newLead.$id,
          customerName: newLead.customerName,
          originCountry: newLead.originCountry,
          destinationCountry: newLead.destinationCountry,
          weight: newLead.weight,
          weightUnit: newLead.weightUnit,
        },
      });
    } catch (error) {
      toast.error('Failed to create lead', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    }
  };

  // Handle lead update
  const handleLeadUpdated = async (id: string, leadData: Partial<Lead>) => {
    try {
      const updatedLead = await updateLead(id, leadData);
      if (updatedLead) {
        setEditingLead(null);
        toast.success('Lead updated successfully!');

        // Refresh the leads table to show the updated lead
        await fetchLeads();

        // Log lead update
        console.log('✅ Lead updated successfully:', updatedLead.$id);

        // Send notification to customer
        await sendCustomerNotification(updatedLead.customerEmail, {
          title: 'Your Shipment Request Updated',
          message: `Your shipment request has been updated. We'll keep you informed of any changes.`,
          type: 'lead',
          priority: 'medium',
          data: {
            leadId: updatedLead.$id,
            customerName: updatedLead.customerName,
            changes: Object.keys(leadData),
          },
        });
      }
      return updatedLead;
    } catch (error) {
      toast.error('Failed to update lead', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
      return null;
    }
  };

  // Handle lead deletion
  const handleLeadDeleted = async (leadId: string) => {
    try {
      const success = await deleteLead(leadId);
      if (success) {
        setDeletingLead(null);
        toast.success('Lead deleted successfully!');

        // Refresh the leads table to remove the deleted lead
        await fetchLeads();
      }
      return success;
    } catch (error) {
      toast.error('Failed to delete lead', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
      return false;
    }
  };

  // Handle status change in table
  const handleStatusChange = async (leadId: string, newStatus: string) => {
    try {
      const updatedLead = await updateLead(leadId, { status: newStatus as any });
      if (updatedLead && userId) {
        toast.success(`Lead status updated to ${newStatus}!`);

        // Refresh the leads table to show the updated status
        await fetchLeads();

        // Send notification to admin
        await sendNotification({
          userId,
          title: 'Lead Status Changed',
          message: `Lead for ${updatedLead.customerName} status changed to ${newStatus}`,
          type: 'lead',
          priority: newStatus === 'failed' ? 'high' : 'medium',
          data: {
            leadId: updatedLead.$id,
            customerName: updatedLead.customerName,
            oldStatus: updatedLead.status,
            newStatus,
          },
        });

        // Trigger a custom event to refresh notifications
        window.dispatchEvent(new CustomEvent('notification-created'));

        // Send notification to customer
        const statusMessages = {
          new: 'Your shipment request has been received and is being processed.',
          contacted: 'We have contacted you regarding your shipment request.',
          shipped: 'Great news! Your shipment has been processed and is on its way.',
          failed:
            'We encountered an issue with your shipment request. Please contact us for assistance.',
        };

        await sendCustomerNotification(updatedLead.customerEmail, {
          title: `Shipment Status: ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`,
          message:
            statusMessages[newStatus as keyof typeof statusMessages] ||
            `Your shipment status has been updated to: ${newStatus}`,
          type: 'lead',
          priority: newStatus === 'failed' ? 'high' : 'medium',
          data: {
            leadId: updatedLead.$id,
            customerName: updatedLead.customerName,
            oldStatus: updatedLead.status,
            newStatus,
          },
        });
      }
    } catch (error) {
      toast.error('Failed to update lead status', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    try {
      await fetchLeads();
      toast.success('Leads refreshed successfully!');
    } catch (error) {
      toast.error('Failed to refresh leads', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    }
  };

  // Filter leads based on status
  const filteredLeads = React.useMemo(() => {
    if (statusFilter === 'all') return leads;
    return leads.filter((lead) => lead.status === statusFilter);
  }, [leads, statusFilter]);

  // Handle tab change
  const handleTabChange = (value: string) => {
    setStatusFilter(value === 'all-leads' ? 'all' : value);
  };

  // Search leads
  const searchedLeads = React.useMemo(() => {
    if (!searchTerm) return filteredLeads;
    const term = searchTerm.toLowerCase();
    return filteredLeads.filter(
      (lead) =>
        lead.customerName.toLowerCase().includes(term) ||
        lead.customerEmail.toLowerCase().includes(term) ||
        lead.customerPhone.includes(term),
    );
  }, [filteredLeads, searchTerm]);

  // Calculate stats
  const stats = React.useMemo(() => {
    const counts = leads.reduce(
      (acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      total: leads.length,
      new: counts.new || 0,
      contacted: counts.contacted || 0,
      shipped: counts.shipped || 0,
      failed: counts.failed || 0,
    };
  }, [leads]);

  // Data table setup
  const table = useDataTableInstance({
    data: searchedLeads,
    columns: leadsColumns({
      onEdit: setEditingLead,
      onDelete: setDeletingLead,
      onView: handleViewLead,
      onStatusChange: handleStatusChange,
    }),
    getRowId: (row) => row.$id ?? Math.random().toString(),
  });

  // Loading state
  if (loading && leads.length === 0) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
            <p className="text-muted-foreground">Loading leads...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && leads.length === 0) {
    return (
      <div className="flex flex-col gap-4 md:gap-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="text-destructive mx-auto mb-4 h-8 w-8" />
            <h3 className="mb-2 text-lg font-semibold">Failed to load leads</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => fetchLeads()} variant="outline">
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
      <AnalyticsDashboard stats={stats} loading={loading} />

      {/* Main Content */}
      <Tabs
        defaultValue="all-leads"
        value={statusFilter === 'all' ? 'all-leads' : statusFilter}
        onValueChange={handleTabChange}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all-leads">All Leads ({stats.total})</TabsTrigger>
            <TabsTrigger value="new">New ({stats.new})</TabsTrigger>
            <TabsTrigger value="contacted">Contacted ({stats.contacted})</TabsTrigger>
            <TabsTrigger value="shipped">Shipped ({stats.shipped})</TabsTrigger>
            <TabsTrigger value="failed">Failed ({stats.failed})</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <div className="border-primary h-4 w-4 rounded-full border-2 border-t-transparent" />
              <span className="ml-2 hidden lg:inline">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsCreateDialogOpen(true)}>
              <Plus />
              <span className="hidden lg:inline">Create Lead</span>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search by customer name, email, or phone..."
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
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Data Table */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border">
            <DataTable
              table={table}
              columns={leadsColumns({
                onEdit: setEditingLead,
                onDelete: setDeletingLead,
                onView: handleViewLead,
                onStatusChange: handleStatusChange,
              })}
            />
          </div>
          <DataTablePagination table={table} />
        </div>
      </Tabs>

      {/* Dialogs */}
      <CreateLeadDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onLeadCreated={handleLeadCreated}
      />

      {editingLead && (
        <EditLeadDialog
          lead={editingLead}
          open={!!editingLead}
          onOpenChange={(open) => !open && setEditingLead(null)}
          onLeadUpdated={handleLeadUpdated}
        />
      )}

      {deletingLead && (
        <DeleteLeadDialog
          lead={deletingLead}
          open={!!deletingLead}
          onOpenChange={(open) => !open && setDeletingLead(null)}
          onLeadDeleted={handleLeadDeleted}
        />
      )}
    </div>
  );
}

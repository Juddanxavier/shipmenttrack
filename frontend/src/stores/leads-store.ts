import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { LEAD_STATUSES, type LeadStatus, type Lead } from '@/lib/leads';

interface LeadsState {
  // State
  leads: Lead[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchLeads: (queries?: string[]) => Promise<void>;
  createLead: (leadData: Omit<Lead, '$id' | 'createdAt' | 'updatedAt'>) => Promise<Lead | null>;
  updateLead: (id: string, leadData: Partial<Lead>) => Promise<Lead | null>;
  deleteLead: (id: string) => Promise<boolean>;
  clearError: () => void;
  clearLeads: () => void;
}

export const useLeadsStore = create<LeadsState>()(
  devtools(
    (set, get) => ({
      // Initial state
      leads: [],
      loading: false,
      error: null,

      // Fetch leads
      fetchLeads: async (queries: string[] = []) => {
        try {
          set({ loading: true, error: null });

          // Use provided queries or empty array
          const finalQueries = queries;

          console.log('🔍 Final queries:', finalQueries);

          const response = await fetch(
            '/api/leads?' +
              new URLSearchParams({
                queries: JSON.stringify(finalQueries),
              }),
          );

          if (!response.ok) {
            const errorData = await response
              .json()
              .catch(() => ({ error: 'Failed to fetch leads' }));
            throw new Error(errorData.error ?? 'Failed to fetch leads');
          }

          const data = await response.json();
          set({ leads: data.leads ?? [], loading: false });
        } catch (error) {
          console.error('Error fetching leads:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch leads',
            loading: false,
          });
        }
      },

      // Create lead
      createLead: async (leadData) => {
        try {
          set({ loading: true, error: null });

          const now = new Date().toISOString();
          const newLeadData = {
            ...leadData,
            createdAt: now,
            updatedAt: now,
          };

          const response = await fetch('/api/leads', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(newLeadData),
          });

          if (!response.ok) {
            const errorData = await response
              .json()
              .catch(() => ({ error: 'Failed to create lead' }));
            throw new Error(errorData.error ?? 'Failed to create lead');
          }

          const data = await response.json();
          const newLead = data.lead;

          // Add to local state
          set((state) => ({
            leads: [newLead, ...state.leads],
            loading: false,
          }));

          return newLead;
        } catch (error) {
          console.error('Error creating lead:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to create lead',
            loading: false,
          });
          return null;
        }
      },

      // Update lead
      updateLead: async (id, leadData) => {
        try {
          set({ loading: true, error: null });

          const now = new Date().toISOString();
          const updateData = {
            ...leadData,
            updatedAt: now,
          };

          const response = await fetch(`/api/leads/${id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData),
          });

          if (!response.ok) {
            const errorData = await response
              .json()
              .catch(() => ({ error: 'Failed to update lead' }));
            throw new Error(errorData.error ?? 'Failed to update lead');
          }

          const data = await response.json();
          const updatedLead = data.lead;

          // Update in local state
          set((state) => ({
            leads: state.leads.map((lead) => (lead.$id === id ? updatedLead : lead)),
            loading: false,
          }));

          return updatedLead;
        } catch (error) {
          console.error('Error updating lead:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update lead',
            loading: false,
          });
          return null;
        }
      },

      // Delete lead
      deleteLead: async (id) => {
        try {
          set({ loading: true, error: null });

          const response = await fetch(`/api/leads/${id}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            const errorData = await response
              .json()
              .catch(() => ({ error: 'Failed to delete lead' }));
            throw new Error(errorData.error ?? 'Failed to delete lead');
          }

          // Remove from local state
          set((state) => ({
            leads: state.leads.filter((lead) => lead.$id !== id),
            loading: false,
          }));

          return true;
        } catch (error) {
          console.error('Error deleting lead:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete lead',
            loading: false,
          });
          return false;
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Clear leads
      clearLeads: () => set({ leads: [] }),
    }),
    {
      name: 'leads-store',
    },
  ),
);

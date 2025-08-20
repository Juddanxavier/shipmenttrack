// Production-Grade Lead Management System
// Consolidated and optimized for performance and maintainability

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'quoted',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

// Lead schema
export interface Lead {
  $id?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerId: string; // ID of the customer user this lead is assigned to
  originCountry: string;
  destinationCountry: string;
  weight: number;
  weightUnit: 'kg' | 'lbs';
  status: LeadStatus;
  description?: string;
  adminId: string; // ID of the admin who created this lead
  adminCountry: string;
  createdAt: string;
  updatedAt: string;
}

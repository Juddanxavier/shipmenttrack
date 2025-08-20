'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Lead } from '@/lib/leads';

interface DeleteLeadDialogProps {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLeadDeleted: (leadId: string) => Promise<boolean>;
}

export function DeleteLeadDialog({
  lead,
  open,
  onOpenChange,
  onLeadDeleted,
}: DeleteLeadDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    try {
      setIsLoading(true);
      const success = await onLeadDeleted(lead.$id!);
      if (success) {
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Error deleting lead:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete lead');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Delete Lead
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this lead? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{lead.customerName}</strong> - {lead.customerEmail}
            <br />
            <span className="text-muted-foreground text-sm">
              {lead.originCountry} → {lead.destinationCountry} ({lead.weight} {lead.weightUnit})
            </span>
          </AlertDescription>
        </Alert>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={isLoading}>
            {isLoading ? 'Deleting...' : 'Delete Lead'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

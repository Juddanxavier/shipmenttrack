'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Package, Loader2, Trash2, AlertTriangle } from 'lucide-react';
import type { ShipmentTracking } from '@/lib/shipping';

interface DeleteTrackingDialogProps {
  tracking: ShipmentTracking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTrackingDeleted: (trackingId: string) => void;
}

export function DeleteTrackingDialog({
  tracking,
  open,
  onOpenChange,
  onTrackingDeleted,
}: DeleteTrackingDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      onTrackingDeleted(tracking.$id!);
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to delete tracking record', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-destructive flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Delete Tracking
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this tracking record? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <Package className="text-muted-foreground h-4 w-4" />
              <span className="font-medium">{tracking.trackingNumber}</span>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">
              {tracking.addressTo.name} • {tracking.addressTo.city}, {tracking.addressTo.state}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Tracking
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Package, Loader2, Edit } from 'lucide-react';
import { SUPPORTED_CARRIERS, CARRIER_DISPLAY_NAMES } from '@/lib/shipping';
import type { ShipmentTracking } from '@/lib/shipping';

const editTrackingSchema = z.object({
  trackingNumber: z.string().min(1, 'Tracking number is required'),
  carrier: z.string().min(1, 'Carrier is required'),
});

type EditTrackingFormData = z.infer<typeof editTrackingSchema>;

interface EditTrackingDialogProps {
  tracking: ShipmentTracking;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTrackingUpdated: (id: string, trackingData: Partial<EditTrackingFormData>) => void;
}

export function EditTrackingDialog({
  tracking,
  open,
  onOpenChange,
  onTrackingUpdated,
}: EditTrackingDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<EditTrackingFormData>({
    resolver: zodResolver(editTrackingSchema),
    defaultValues: {
      trackingNumber: tracking.trackingNumber,
      carrier: tracking.carrier,
    },
  });

  // Update form when tracking changes
  useEffect(() => {
    if (tracking) {
      form.reset({
        trackingNumber: tracking.trackingNumber,
        carrier: tracking.carrier,
      });
    }
  }, [tracking, form]);

  const onSubmit = async (data: EditTrackingFormData) => {
    try {
      setIsSubmitting(true);

      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      onTrackingUpdated(tracking.$id!, data);
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to update tracking record', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.reset({
      trackingNumber: tracking.trackingNumber,
      carrier: tracking.carrier,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Edit Tracking
          </DialogTitle>
          <DialogDescription>Update the tracking information for this shipment.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="trackingNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tracking Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter tracking number..."
                      {...field}
                      className="font-mono"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="carrier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Carrier</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a carrier" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SUPPORTED_CARRIERS.map((carrier) => (
                        <SelectItem key={carrier} value={carrier}>
                          {CARRIER_DISPLAY_NAMES[carrier]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Package className="mr-2 h-4 w-4" />
                    Update Tracking
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

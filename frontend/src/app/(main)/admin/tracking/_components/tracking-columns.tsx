import { ColumnDef } from '@tanstack/react-table';
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import type { ShipmentTracking } from '@/lib/shipping';
import { CARRIER_DISPLAY_NAMES } from '@/lib/shipping';

interface TrackingColumnsProps {
  onEdit: (tracking: ShipmentTracking) => void;
  onDelete: (tracking: ShipmentTracking) => void;
  onView: (tracking: ShipmentTracking) => void;
}

export const trackingColumns = ({
  onEdit,
  onDelete,
  onView,
}: TrackingColumnsProps): ColumnDef<ShipmentTracking>[] => [
  {
    accessorKey: 'trackingNumber',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tracking Number" />,
    cell: ({ row }) => (
      <div>
        <div className="font-mono font-medium">{row.original.trackingNumber}</div>
        <div className="text-muted-foreground text-sm">
          {CARRIER_DISPLAY_NAMES[row.original.carrier as keyof typeof CARRIER_DISPLAY_NAMES] ||
            row.original.carrier}
        </div>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'recipient',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Recipient" />,
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="font-medium">{row.original.addressTo.name}</div>
        <div className="text-muted-foreground">
          {row.original.addressTo.city}, {row.original.addressTo.state}
        </div>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => {
      const status = row.original.status;

      const getStatusColor = (status: string) => {
        switch (status) {
          case 'delivered':
            return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
          case 'in_transit':
            return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
          case 'pending':
            return 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100';
          case 'failed':
            return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
          default:
            return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100';
        }
      };

      const getStatusIcon = (status: string) => {
        switch (status) {
          case 'delivered':
            return <CheckCircle className="h-3 w-3" />;
          case 'in_transit':
            return <Truck className="h-3 w-3" />;
          case 'pending':
            return <Clock className="h-3 w-3" />;
          case 'failed':
            return <AlertCircle className="h-3 w-3" />;
          default:
            return <Package className="h-3 w-3" />;
        }
      };

      const getStatusDisplayName = (status: string) => {
        return status
          .split('_')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
      };

      return (
        <Badge className={`flex items-center gap-1 ${getStatusColor(status)}`}>
          {getStatusIcon(status)}
          {getStatusDisplayName(status)}
        </Badge>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'eta',
    header: ({ column }) => <DataTableColumnHeader column={column} title="ETA" />,
    cell: ({ row }) => {
      const eta = row.original.eta;
      if (!eta) return <span className="text-muted-foreground text-sm">Not available</span>;

      return <span className="text-sm">{new Date(eta).toLocaleDateString()}</span>;
    },
  },
  {
    accessorKey: 'serviceLevel',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Service" />,
    cell: ({ row }) => <span className="text-sm">{row.original.serviceLevel}</span>,
  },
  {
    accessorKey: 'lastUpdated',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Last Updated" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {new Date(row.original.lastUpdated).toLocaleDateString()}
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
          <DropdownMenuItem onClick={() => onEdit(row.original)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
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

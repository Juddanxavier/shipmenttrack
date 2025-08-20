import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import type { Lead } from '@/lib/leads';

interface LeadsColumnsProps {
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onView: (lead: Lead) => void;
  onStatusChange: (leadId: string, newStatus: string) => void;
}

export const leadsColumns = ({
  onEdit,
  onDelete,
  onView,
  onStatusChange,
}: LeadsColumnsProps): ColumnDef<Lead>[] => [
  {
    accessorKey: 'customerName',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Customer" />,
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.customerName}</div>
        <div className="text-muted-foreground text-sm">{row.original.customerEmail}</div>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'customerPhone',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Phone" />,
    cell: ({ row }) => <span className="text-sm">{row.original.customerPhone}</span>,
    enableSorting: false,
  },
  {
    accessorKey: 'route',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Route" />,
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="font-medium">{row.original.originCountry}</div>
        <div className="text-muted-foreground">→ {row.original.destinationCountry}</div>
      </div>
    ),
    enableSorting: false,
  },
  {
    accessorKey: 'weight',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Weight" />,
    cell: ({ row }) => (
      <span className="text-sm">
        {row.original.weight} {row.original.weightUnit}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => {
      const status = row.original.status;
      const getStatusColor = (status: string) => {
        switch (status) {
          case 'new':
            return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
          case 'contacted':
            return 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100';
          case 'shipped':
            return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
          case 'failed':
            return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
          default:
            return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100';
        }
      };

      return (
        <Select
          value={status}
          onValueChange={(newStatus) => onStatusChange(row.original.$id!, newStatus)}
        >
          <SelectTrigger className={`h-8 w-[120px] ${getStatusColor(status)}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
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
            View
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

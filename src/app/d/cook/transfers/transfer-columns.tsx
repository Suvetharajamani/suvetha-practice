import SortingButton from "@/components/sorting-button";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

export const transferColumns: ColumnDef<any>[] = [
  {
    header({ column }) {
      return <SortingButton column={column}>Transferred On</SortingButton>;
    },
    accessorKey: "created_at",
    cell: ({ row }) => {
      return (
        <span>
          {format(new Date(row.original.created_at), "dd MMM yyyy - HH:mm")}
        </span>
      );
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Name</SortingButton>;
    },
    accessorKey: "inventoryName",
    cell: ({ row }) => {
      return <span>{row.original.inventory?.name}</span>;
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Quantity</SortingButton>;
    },
    accessorKey: "quantity",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.quantity} {row.original.inventory.unit}
        </span>
      );
    },
  },
  {
    header: "From",
    accessorKey: "from",
    cell: ({ row }) => {
      return <span>{row.original.fromKitchen?.name}</span>;
    },
  },
  {
    header: "To",
    accessorKey: "to",
    cell: ({ row }) => {
      return <span>{row.original.toKitchen?.name}</span>;
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>User</SortingButton>;
    },
    accessorKey: "user",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.user?.name} | {row.original.user?.email}
        </span>
      );
    },
  },
  {
    header: "Reason",
    accessorKey: "reason",
    cell: ({ row }) => {
      return <span>{row.original.reason || "No reason provided"}</span>;
    },
  },
];

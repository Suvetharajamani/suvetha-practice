import SortingButton from "@/components/sorting-button";
import { Inward } from "@anujs.dev/inventory-types-utils";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import Link from "next/link";

export const inwardColumns: ColumnDef<Inward>[] = [
  { accessorKey: "id" },
  {
    header({ column }) {
      return <SortingButton column={column}>Added On</SortingButton>;
    },
    accessorKey: "created_at",
    cell: ({ row }) => {
      return <span>{format(row.original.created_at, "dd MMM yyyy")}</span>;
    },
    enableSorting: true,
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Vendor</SortingButton>;
    },
    accessorKey: "vendor",
    cell: ({ row }) => {
      return <span>{row.original.vendor.name}</span>;
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Bill No</SortingButton>;
    },
    accessorKey: "bill_no",
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Bill Date</SortingButton>;
    },
    accessorKey: "date",
    cell: ({ row }) => {
      return <span>{format(row.original.date, "dd MMM yyyy")}</span>;
    },
  },
  {
    header: "Entries",
    accessorKey: "entries",
    cell: ({ row }) => {
      return (
        // @ts-ignore
        <Link href={`/d/admin/inventory/inward/${row.original.id}`}>View</Link>
      );
    },
  },
];

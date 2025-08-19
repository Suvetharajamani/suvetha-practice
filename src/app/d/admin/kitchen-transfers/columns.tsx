import SortingButton from "@/components/sorting-button";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

export const columns: ColumnDef<any>[] = [
  {
    header({ column }) {
      return <SortingButton column={column}>Transferred On</SortingButton>;
    },
    accessorKey: "timestamp",
    cell: ({ row }) => {
      return (
        <span>
          {format(new Date(row.original.timestamp), "dd MMM yyyy - HH:mm")}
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
      return (
        <span>
          {row.original.details.inventory?.name ||
            row.original.details.metadata?.inventory?.name ||
            "-"}
        </span>
      );
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Quantity</SortingButton>;
    },
    accessorKey: "quantity",
    cell: ({ row }) => {
      if (row.original.source === "log") {
        return (
          <span>
            {row.original.details.metadata.quantity}{" "}
            {row.original.details.metadata.unit}
          </span>
        );
      }

      return (
        <span>
          {row.original.details.quantity} {row.original.details.inventory.unit}
        </span>
      );
    },
  },
  {
    header: "From",
    accessorKey: "from",
    cell: ({ row }) => {
      return (
        <span>{row.original.details.fromKitchen?.name || "Inventory"}</span>
      );
    },
  },
  {
    header: "To",
    accessorKey: "to",
    cell: ({ row }) => {
      return (
        <span>
          {row.original.details.toKitchen?.name ||
            row.original.details.metadata?.kitchen?.name ||
            "Unknown"}
        </span>
      );
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>User</SortingButton>;
    },
    accessorKey: "user",
    cell: ({ row }) => {
      if (row.original.source === "system") {
        return (
          <span>
            {row.original.details.user?.name} |{" "}
            {row.original.details.user?.email}
          </span>
        );
      } else {
        return <span>Admin</span>;
      }
    },
  },
  {
    header: "Reason",
    accessorKey: "reason",
    cell: ({ row }) => {
      if (row.original.source === "log") {
        return <span>{row.original.details.metadata.activity}</span>;
      }
      return <span>{row.original.details.reason || "unknown"}</span>;
    },
  },
];

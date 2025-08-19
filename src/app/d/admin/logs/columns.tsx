import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import SortingButton from "@/components/sorting-button";
import { Log, ServiceMappings } from "@anujs.dev/inventory-types-utils";

export const columns: ColumnDef<Log>[] = [
  {
    header({ column }) {
      return <SortingButton column={column}>Log time</SortingButton>;
    },
    accessorKey: "timestamp",
    cell: ({ row }) => {
      return (
        <span>{format(row.original.timestamp, "MMM d, yyyy h:mm a")}</span>
      );
    },
  },
  {
    header: "Action",
    accessorKey: "metadata.context",
    cell: ({ row }) => {
      // @ts-expect-error it is mapped using this
      return <span>{ServiceMappings[row.original.context]}</span>;
    },
  },

  {
    header: "User",
    accessorKey: "metadata.user.name",
  },
  {
    header: "Role",
    accessorKey: "metadata.user.role",
  },
  {
    header: "Description",
    accessorKey: "metadata.activity",
  },
];

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Vendor } from "@anujs.dev/inventory-types-utils/dist/types/vendor";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Edit } from "lucide-react";
export const columns: ColumnDef<Vendor>[] = [
  {
    header: "Added On",
    accessorKey: "created_at",
    cell: ({ row }) => {
      return <span>{format(row.original.created_at, "dd MMM yyyy")}</span>;
    },
    enableSorting: true,
  },
  {
    header: "Name",
    accessorKey: "name",
  },
  {
    header: "Store",
    accessorKey: "store_name",
  },
  {
    header: "Phone",
    accessorKey: "phone_number",
  },
  {
    header: "State",
    accessorKey: "state",
  },
  {
    header: "Actions",
    cell: ({ row }) => {
      const { data } = useQuery({
        queryKey: ["vendor", row.original.id],
      });
      return (
        <Sheet>
          <SheetTrigger asChild>
            <Button size={"icon"} variant={"outline"}>
              <Edit />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Edit Vendor</SheetTitle>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      );
    },
  },
];

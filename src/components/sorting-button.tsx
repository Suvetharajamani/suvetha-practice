import React from "react";
import { Button } from "./ui/button";
import { Column } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";

interface ISortingButtonProps {
  children: React.ReactNode;
  column: Column<any, unknown>;
}
export default function SortingButton({
  children,
  column,
}: ISortingButtonProps) {
  return (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {children}
      <ArrowUpDown className="ml-2 h-4 w-4" />
    </Button>
  );
}

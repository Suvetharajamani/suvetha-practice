"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { zodResolver } from "@hookform/resolvers/zod";
import type { QueryObserverResult, RefetchOptions } from "@tanstack/query-core";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleCheckBig,
  Search,
  MoveIcon as TransferIcon,
} from "lucide-react";
import React, { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Kitchen } from "@anujs.dev/inventory-types-utils";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  refetch: (
    options?: RefetchOptions | undefined
  ) => Promise<QueryObserverResult<any, Error>>;
  columnVisibility?: Record<string, boolean>;
}

const InventoryTransferSchema = z.object({
  inventoryId: z.string().uuid({ message: "Invalid inventory ID format" }),
  quantity: z
    .number()
    .positive({ message: "Quantity must be greater than zero" }),
  unit: z.string().min(1, { message: "Unit is required" }),
});

export const AddMultipleInventoriesToKitchenSchema = z.object({
  kitchenId: z.string().uuid({ message: "Invalid kitchen ID format" }),
  inventories: z
    .array(InventoryTransferSchema)
    .min(1, { message: "At least one inventory item is required" }),
});

export type AddMultipleInventoriesToKitchenDto = z.infer<
  typeof AddMultipleInventoriesToKitchenSchema
>;

export function DataTableSelection<TData, TValue>({
  columns,
  data,
  refetch,
  columnVisibility = {},
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [rowSelection, setRowSelection] = React.useState({});
  const mergedColumnVisibility = {
    id: false,
    userType: false,
    ...columnVisibility,
  };

  const table = useReactTable({
    initialState: {
      columnVisibility: mergedColumnVisibility,
    },
    meta: {
      refetch,
    },
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      rowSelection,
      columnFilters,
    },
  });

  const form = useForm<AddMultipleInventoriesToKitchenDto>({
    resolver: zodResolver(AddMultipleInventoriesToKitchenSchema),
    defaultValues: {
      inventories: [],
      kitchenId: "",
    },
  });

  const { fields, append, update, remove } = useFieldArray({
    control: form.control,
    name: "inventories",
  });

  const { data: kitchens } = useQuery({
    queryKey: ["kitchens"],
    queryFn: async () => {
      const { data } = await client.get("user/kitchens");
      return data;
    },
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  const [selected, setSelected] = useState("");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const { mutate: transfer } = useMutation({
    mutationFn: async (values: AddMultipleInventoriesToKitchenDto) => {
      await client.post(`kitchen-inventory/add-multiple/${values.kitchenId}`, {
        inventories: values.inventories,
      });
    },
    onSuccess: () => {
      toast({
        title: "Transfer Complete",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        className: "bg-green-700 text-white",
      });
      refetch();
      setOpen(false);
      remove();
    },
  });

  function onSubmit(values: AddMultipleInventoriesToKitchenDto) {
    transfer(values);
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="text-sm text-gray-500">
          {table.getFilteredSelectedRowModel().rows.length > 0 && (
            <span className="font-medium text-emerald-700">
              {table.getFilteredSelectedRowModel().rows.length} items selected
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search inventory..."
              value={
                (table.getColumn("name")?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn("name")?.setFilterValue(event.target.value)
              }
              className="pl-9 w-[250px] border-gray-200 focus:ring-emerald-500"
            />
          </div>

          {table.getFilteredSelectedRowModel().rows.length > 0 && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <TransferIcon className="mr-2 h-4 w-4" />
                  Transfer Selected
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-emerald-800">
                    Transfer Items to Kitchen
                  </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="kitchenId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-emerald-700">
                            Select Kitchen
                          </FormLabel>
                          <FormControl>
                            <div className="grid grid-cols-2 gap-3">
                              {kitchens?.map((kitchen: Kitchen) => (
                                <div
                                  key={kitchen.id}
                                  className={`rounded-md border p-3 flex flex-col cursor-pointer transition-colors ${
                                    selected === kitchen.id
                                      ? "border-emerald-500 bg-emerald-50"
                                      : "border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50"
                                  }`}
                                  onClick={() => {
                                    field.onChange(kitchen.id);
                                    setSelected(kitchen.id);
                                  }}
                                >
                                  <div className="flex justify-between items-center">
                                    <p className="text-sm font-medium">
                                      {kitchen.name}
                                    </p>
                                    {selected !== kitchen.id ? (
                                      <Circle
                                        size={16}
                                        className="text-gray-400"
                                      />
                                    ) : (
                                      <CircleCheckBig
                                        size={16}
                                        className="text-emerald-600"
                                      />
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      <h3 className="text-sm font-medium text-gray-700">
                        Transfer Quantities
                      </h3>
                      {table.getSelectedRowModel().rows.map((row: any) => {
                        const existsIndex = fields.findIndex(
                          (x) => x.inventoryId === row.original.id
                        );

                        const quantity =
                          existsIndex !== -1 ? fields[existsIndex].quantity : 0;

                        const handleQuantityChange = (value: number) => {
                          if (existsIndex !== -1) {
                            update(existsIndex, {
                              inventoryId: row.original.id,
                              quantity: value,
                              unit: row.original.unit,
                            });
                          } else {
                            append({
                              inventoryId: row.original.id,
                              quantity: value,
                              unit: row.original.unit,
                            });
                          }
                        };

                        return (
                          <div
                            key={row.id}
                            className="p-3 border border-gray-200 rounded-md bg-white"
                          >
                            <div className="flex justify-between items-center mb-2">
                              <div className="font-medium text-emerald-800">
                                {row.original.name}
                              </div>
                              <div className="text-xs text-emerald-600 font-medium">
                                Available: {row.original.stock}{" "}
                                {row.original.unit}
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <Slider
                                className="flex-1"
                                min={0}
                                max={row.original.stock}
                                step={1}
                                value={[quantity]}
                                onValueChange={(value) =>
                                  handleQuantityChange(value[0])
                                }
                              />

                              <Input
                                className="w-16 text-center border-gray-200"
                                type="number"
                                min={0}
                                max={row.original.stock}
                                value={quantity}
                                onChange={(e) => {
                                  const newValue = Math.min(
                                    Math.max(e.target.valueAsNumber || 0, 0),
                                    row.original.stock
                                  );
                                  handleQuantityChange(newValue);
                                }}
                              />

                              <span className="text-sm text-gray-500 w-8">
                                {row.original.unit}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setOpen(false)}
                        className="border-gray-200"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={!form.formState.isValid}
                        className="bg-[#031274] hover:bg-emerald-700"
                      >
                        Complete Transfer
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="border-t border-gray-100">
        <Table>
          <TableHeader className="bg-gray-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="text-center border-r border-gray-100 [&:last-child]:border-r-0 text-emerald-700 font-medium py-3"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={`hover:bg-emerald-50 transition-colors border-b border-gray-100 [&:last-child]:border-b-0 ${
                    row.getIsSelected() ? "bg-emerald-50/70" : ""
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="text-center border-r border-gray-100 [&:last-child]:border-r-0 py-3"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-gray-500"
                >
                  No inventory items found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between p-4 border-t border-gray-100 bg-gray-50">
        <div className="text-sm text-gray-500">
          Showing{" "}
          {table.getState().pagination.pageIndex *
            table.getState().pagination.pageSize +
            1}{" "}
          to{" "}
          {Math.min(
            (table.getState().pagination.pageIndex + 1) *
              table.getState().pagination.pageSize,
            table.getRowModel().rows.length
          )}{" "}
          of {table.getRowModel().rows.length} entries
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
          >
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";
import { DataTable } from "@/components/data-table";
import { DialogOverlay } from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { DatePicker } from "@/components/ui/date-picker";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { columns } from "./columns";
import { DataTableSelection } from "./data-table-selection";
import { inwardColumns } from "./inward/columns";
import {
  cn,
  filterInwardByDescriptions,
  filterInwardBySelectedDates,
  getUniqueDescriptions,
  type Inward,
  type FoodItem,
  type Category,
} from "@anujs.dev/inventory-types-utils";

// Helper function to calculate amount with proper decimal precision
const calculatePreciseAmount = (
  quantity: number,
  rate: number,
  gst_rate: number
): number => {
  const baseAmount = quantity * rate;
  const withGst = baseAmount * (1 + gst_rate / 100);
  // Round to 2 decimal places to avoid floating point precision issues
  return Math.round(withGst * 100) / 100;
};

const createInwardEntrySchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  foodItemId: z.string().min(1, "Food item is required"),
  hsn_sac: z.string().optional(),
  gst_rate: z.coerce.number().min(0, "GST rate must be a non-negative number"),
  quantity: z.coerce.number().positive("Quantity must be greater than 0"),
  rate: z.number().positive("Rate must be greater than 0"),
  // unit: z.string().min(1, "Unit is required"),
  amount: z.number().nonnegative("Amount must be a non-negative number"),
  company_name: z.string(),
  manufacturing_date: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Invalid date format",
  }),
});

const createInwardSchema = z.object({
  vendorId: z.string().min(1, "Vendor ID is required"),
  bill_no: z.coerce
    .number()
    .int()
    .positive("Bill number must be a positive integer"),
  bill_url: z.string().optional(),
  date: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: "Invalid date format",
  }),
  entries: z
    .array(createInwardEntrySchema)
    .min(1, "At least one inward entry is required"),
});

type CreateInwardSchema = z.infer<typeof createInwardSchema>;
type CreateInwardSchemaEntry = z.infer<typeof createInwardEntrySchema>;

export default function InventoryPage() {
  const [open, setOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<
    Record<number, string>
  >({});
  const [availableFoodItems, setAvailableFoodItems] = useState<
    Record<number, FoodItem[]>
  >({});

  const { data: vendors } = useQuery({
    queryKey: ["vendors"],
    queryFn: async () => {
      const { data } = await client.get("vendor");
      return data;
    },
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories-with-items"],
    queryFn: async () => {
      const { data } = await client.get("category?relations=true");
      return data as Category[];
    },
  });

  const { toast } = useToast();
  const { data: inventory, refetch: inventoryRefetch } = useQuery({
    queryKey: ["inventory"],
    queryFn: async () => {
      const { data } = await client.get("im/inventory");
      return data;
    },
  });

  const { data: inwards, refetch: inwardsRefetch } = useQuery({
    queryKey: ["inwards"],
    queryFn: async () => {
      const { data } = await client.get("im/inwards");
      return data;
    },
  });

  const { mutate: addInward, isPending } = useMutation({
    mutationFn: async (data: CreateInwardSchema) => {
      // Transform the data to match the backend expectations
      const transformedData = {
        ...data,
        entries: data.entries.map((entry) => ({
          food_item_id: entry.foodItemId,
          hsn_sac: entry.hsn_sac,
          gst_rate: entry.gst_rate,
          quantity: entry.quantity,
          rate: entry.rate,
          amount: entry.amount,
          company_name: entry.company_name,
          manufacturing_date: entry.manufacturing_date,
        })),
      };

      return client.post("im/inwards", transformedData);
    },
    onSuccess: () => {
      toast({
        title: "Inventory updated successfully",
        className: "bg-green-700 text-white",
      });
      setOpen(false);
      inventoryRefetch();
      inwardsRefetch();
      form.reset();
      setSelectedCategories({});
      setAvailableFoodItems({});
    },
  });

  const form = useForm<CreateInwardSchema>({
    resolver: zodResolver(createInwardSchema),
    defaultValues: {
      vendorId: "",
      bill_no: 0,
      bill_url: "",
      date: "",
      entries: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "entries",
  });

  // Watch all entries to calculate total
  const watchEntries = useWatch({
    control: form.control,
    name: "entries",
    defaultValue: [],
  });

  // Calculate total amount of all entries
  const totalAmount = useMemo(() => {
    return watchEntries
      .reduce((sum, entry) => sum + (entry.amount || 0), 0)
      .toFixed(2);
  }, [watchEntries]);

  // Update available food items when category changes
  useEffect(() => {
    if (categories && Object.keys(selectedCategories).length > 0) {
      const newAvailableFoodItems: Record<number, FoodItem[]> = {};

      Object.entries(selectedCategories).forEach(([index, categoryId]) => {
        const category = categories.find((c) => c.id === categoryId);
        if (category) {
          // Sort food items alphabetically by name
          const sortedFoodItems = [...(category.food_items || [])].sort(
            (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())
          );
          newAvailableFoodItems[Number(index)] = sortedFoodItems;
        } else {
          newAvailableFoodItems[Number(index)] = [];
        }
      });

      setAvailableFoodItems(newAvailableFoodItems);
    }
  }, [selectedCategories, categories]);

  // Handle category change
  const handleCategoryChange = (index: number, value: string) => {
    setSelectedCategories((prev) => ({
      ...prev,
      [index]: value,
    }));

    // Reset food item selection when category changes
    form.setValue(`entries.${index}.foodItemId`, "");
  };

  function onSubmit(values: CreateInwardSchema) {
    addInward(values);
  }

  const [filteredInwards, setFilteredInwards] = useState<
    Inward[] & { id: string }[]
  >([]);

  const [filterItems, setFilterItems] = useState<string[]>();
  const [selectedFilter, setSelectedFilter] = useState("");

  useEffect(() => {
    if (inwards) {
      setFilteredInwards(inwards);
      const items = getUniqueDescriptions(inwards);
      setFilterItems(items);
    }
  }, [inwards]);

  const [dates, setDates] = useState<string[]>([]);

  useEffect(() => {
    if (dates.length > 0 && inwards) {
      const filtered = filterInwardBySelectedDates(inwards, dates);
      // @ts-ignore
      setFilteredInwards(filtered);
    } else {
      if (dates.length == 0 && inwards) {
        setFilteredInwards(inwards);
      }
    }
  }, [dates]);

  useEffect(() => {
    if (selectedFilter && inwards) {
      const filtered = filterInwardByDescriptions(inwards, [selectedFilter]);
      // @ts-ignore
      setFilteredInwards(filtered);
    } else {
      setFilteredInwards(inwards);
    }
  }, [selectedFilter]);

  return (
    <div className="px-3 sm:px-6 py-4 sm:py-8 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-emerald-800">
          Manage Inventory
        </h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#272f6f] hover:bg-[#1f2555] text-white w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Add Inward
            </Button>
          </DialogTrigger>
          <DialogOverlay />
          <DialogContent className="max-w-screen-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-[#272f6f] text-xl">
                Add Inventory
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                className="space-y-4"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <div className="bg-gray-50 p-4 rounded-md border border-gray-200 mb-4">
                  <h3 className="font-medium text-[#272f6f] mb-3">
                    Vendor & Bill Details
                  </h3>
                  <FormField
                    control={form.control}
                    name="vendorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[#272f6f]">Vendor</FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <SelectTrigger className="border-gray-200 focus:ring-[#272f6f]">
                              <SelectValue placeholder="Select Vendor" />
                            </SelectTrigger>
                            <SelectContent>
                              {vendors?.map(
                                (vendor: { id: string; name: string }) => (
                                  <SelectItem key={vendor.id} value={vendor.id}>
                                    {vendor.name}
                                  </SelectItem>
                                )
                              )}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <FormField
                      control={form.control}
                      name="bill_no"
                      render={({ field }) => (
                        <FormItem className="w-full flex flex-col">
                          <FormLabel className="text-[#272f6f]">
                            Bill No
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              className="border-gray-200 focus:ring-[#272f6f]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bill_url"
                      render={({ field }) => (
                        <FormItem className="w-full flex flex-col">
                          <FormLabel className="text-[#272f6f]">
                            Bill Url
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              className="border-gray-200 focus:ring-[#272f6f]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem className="w-full flex flex-col">
                          <FormLabel className="text-[#272f6f]">
                            Bill Date
                          </FormLabel>
                          <FormControl>
                            <DatePicker
                              setDate={(date) => {
                                // @ts-expect-error date is a date object
                                field.onChange(format(date, "yyyy-MM-dd"));
                              }}
                              // @ts-expect-error correct value is passed
                              date={field.value}
                            ></DatePicker>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="border border-gray-200 rounded-md overflow-hidden">
                  <div className="bg-[#f0f4ff] p-3 border-b border-gray-200">
                    <h3 className="font-medium text-[#272f6f]">
                      Inventory Items
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-[#f8faff]">
                        <TableRow>
                          <TableHead className="text-[#272f6f] font-medium">
                            Category
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            Food Item
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            Company Name
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            Expiry Date
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            HSN/SAC
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            GST Rate
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            Quantity
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            Rate/Quantity
                          </TableHead>
                          {/* <TableHead className="text-[#272f6f] font-medium">
                            Unit
                          </TableHead> */}
                          <TableHead className="text-[#272f6f] font-medium">
                            Amount
                          </TableHead>
                          <TableHead className="text-[#272f6f] font-medium">
                            Action
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fields.map((field, index) => (
                          <TableRow key={field.id} className="hover:bg-gray-50">
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.categoryId`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Select
                                        value={field.value}
                                        onValueChange={(value) => {
                                          field.onChange(value);
                                          handleCategoryChange(index, value);
                                        }}
                                      >
                                        <SelectTrigger className="border-gray-200 focus:ring-[#272f6f] w-[150px]">
                                          <SelectValue placeholder="Select Category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {categories?.map((category) => (
                                            <SelectItem
                                              key={category.id}
                                              value={category.id}
                                            >
                                              {category.name}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.foodItemId`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        disabled={!selectedCategories[index]}
                                      >
                                        <SelectTrigger className="border-gray-200 focus:ring-[#272f6f] w-[150px]">
                                          <SelectValue placeholder="Select Food Item" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {availableFoodItems[index]?.map(
                                            (item) => (
                                              <SelectItem
                                                key={item.id}
                                                value={item.id}
                                              >
                                                {item.name}
                                              </SelectItem>
                                            )
                                          )}
                                        </SelectContent>
                                      </Select>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.company_name`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Input
                                        placeholder="Company Name"
                                        {...field}
                                        className="border-gray-200 focus:ring-[#272f6f] w-[150px]"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.manufacturing_date`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <DatePicker
                                        setDate={(date) => {
                                          field.onChange(
                                            // @ts-expect-error date is a date object
                                            format(date, "yyyy-MM-dd")
                                          );
                                        }}
                                        // @ts-expect-error correct value is passed
                                        date={field.value}
                                      ></DatePicker>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.hsn_sac`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Input
                                        placeholder="HSN/SAC"
                                        {...field}
                                        className="border-gray-200 focus:ring-[#272f6f] w-[100px]"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.gst_rate`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Input
                                        type="text"
                                        placeholder="GST Rate"
                                        value={
                                          field.value === 0
                                            ? ""
                                            : field.value.toString()
                                        }
                                        className="border-gray-200 focus:ring-[#272f6f] w-[80px]"
                                        onChange={(e) => {
                                          const inputValue = e.target.value;

                                          // This regex allows decimal points at any position, including at the end
                                          if (
                                            /^$|^\d*\.?\d*$/.test(inputValue)
                                          ) {
                                            // Don't convert to number yet to preserve decimal point at the end
                                            field.onChange(inputValue);

                                            // Only calculate amount if we have a valid number
                                            if (
                                              inputValue !== "" &&
                                              inputValue !== "."
                                            ) {
                                              const gst_rate =
                                                Number.parseFloat(inputValue) ||
                                                0;
                                              const quantity =
                                                form.getValues(
                                                  `entries.${index}.quantity`
                                                ) || 0;
                                              const rate =
                                                form.getValues(
                                                  `entries.${index}.rate`
                                                ) || 0;
                                              form.setValue(
                                                `entries.${index}.amount`,
                                                calculatePreciseAmount(
                                                  quantity,
                                                  rate,
                                                  gst_rate
                                                )
                                              );
                                            }
                                          }
                                        }}
                                        onBlur={(e) => {
                                          // Format to 2 decimal places on blur
                                          const value =
                                            Number.parseFloat(e.target.value) ||
                                            0;
                                          field.onChange(
                                            Number(value.toFixed(2))
                                          );
                                        }}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.quantity`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Input
                                        type="text"
                                        placeholder="Quantity"
                                        value={
                                          field.value === 0
                                            ? ""
                                            : field.value.toString()
                                        }
                                        className="border-gray-200 focus:ring-[#272f6f] w-[80px]"
                                        onChange={(e) => {
                                          const inputValue = e.target.value;

                                          // This regex allows decimal points at any position, including at the end
                                          if (
                                            /^$|^\d*\.?\d*$/.test(inputValue)
                                          ) {
                                            // Don't convert to number yet to preserve decimal point at the end
                                            field.onChange(inputValue);

                                            // Only calculate amount if we have a valid number
                                            if (
                                              inputValue !== "" &&
                                              inputValue !== "."
                                            ) {
                                              const quantity =
                                                Number.parseFloat(inputValue) ||
                                                0;
                                              const rate =
                                                form.getValues(
                                                  `entries.${index}.rate`
                                                ) || 0;
                                              const gst_rate =
                                                form.getValues(
                                                  `entries.${index}.gst_rate`
                                                ) || 0;
                                              form.setValue(
                                                `entries.${index}.amount`,
                                                calculatePreciseAmount(
                                                  quantity,
                                                  rate,
                                                  gst_rate
                                                )
                                              );
                                            }
                                          }
                                        }}
                                        onBlur={(e) => {
                                          // Format to 2 decimal places on blur
                                          const value =
                                            Number.parseFloat(e.target.value) ||
                                            0;
                                          field.onChange(
                                            Number(value.toFixed(2))
                                          );
                                        }}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.rate`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Input
                                        type="text"
                                        placeholder="Rate"
                                        value={
                                          field.value === 0
                                            ? ""
                                            : field.value.toString()
                                        }
                                        className="border-gray-200 focus:ring-[#272f6f] w-[80px]"
                                        onChange={(e) => {
                                          const inputValue = e.target.value;

                                          // This regex allows decimal points at any position, including at the end
                                          if (
                                            /^$|^\d*\.?\d*$/.test(inputValue)
                                          ) {
                                            // Don't convert to number yet to preserve decimal point at the end
                                            field.onChange(inputValue);

                                            // Only calculate amount if we have a valid number
                                            if (
                                              inputValue !== "" &&
                                              inputValue !== "."
                                            ) {
                                              const rate =
                                                Number.parseFloat(inputValue) ||
                                                0;
                                              const quantity =
                                                form.getValues(
                                                  `entries.${index}.quantity`
                                                ) || 0;
                                              const gst_rate =
                                                form.getValues(
                                                  `entries.${index}.gst_rate`
                                                ) || 0;
                                              form.setValue(
                                                `entries.${index}.amount`,
                                                calculatePreciseAmount(
                                                  quantity,
                                                  rate,
                                                  gst_rate
                                                )
                                              );
                                            }
                                          }
                                        }}
                                        onBlur={(e) => {
                                          // Format to 2 decimal places on blur
                                          const value =
                                            Number.parseFloat(e.target.value) ||
                                            0;
                                          field.onChange(
                                            Number(value.toFixed(2))
                                          );
                                        }}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            {/* <TableCell>
                              {}
                            </TableCell> */}
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`entries.${index}.amount`}
                                render={({ field }) => (
                                  <FormItem className="space-y-0">
                                    <FormControl>
                                      <Input
                                        type="number"
                                        placeholder="Amount"
                                        {...field}
                                        className="border-gray-200 focus:ring-[#272f6f] w-[100px]"
                                        readOnly
                                        value={field.value.toFixed(2)}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="destructive"
                                size="icon"
                                onClick={() => {
                                  remove(index);
                                  // Also clean up our tracking state
                                  const newSelectedCategories = {
                                    ...selectedCategories,
                                  };
                                  const newAvailableFoodItems = {
                                    ...availableFoodItems,
                                  };
                                  delete newSelectedCategories[index];
                                  delete newAvailableFoodItems[index];
                                  setSelectedCategories(newSelectedCategories);
                                  setAvailableFoodItems(newAvailableFoodItems);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {fields.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={11}
                              className="text-center py-6 text-gray-500"
                            >
                              No items added yet. Click "Add Item" to begin.
                            </TableCell>
                          </TableRow>
                        )}
                        {fields.length > 0 && (
                          <TableRow className="bg-gray-50 font-medium">
                            <TableCell colSpan={8} className="text-right pr-4">
                              Total Amount:
                            </TableCell>
                            <TableCell colSpan={2}>
                              <div className="font-bold text-[#272f6f]">
                                ₹ {totalAmount}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="p-3 border-t border-gray-200 bg-gray-50">
                    <Button
                      onClick={() => {
                        const newIndex = fields.length;
                        append({
                          categoryId: "",
                          foodItemId: "",
                          amount: 0,
                          gst_rate: 0,
                          hsn_sac: "",
                          quantity: 0,
                          rate: 0,
                          company_name: "",
                          manufacturing_date: format(new Date(), "yyyy-MM-dd"),
                        });
                      }}
                      type="button"
                      className="bg-amber-600 hover:bg-amber-700 text-white"
                      size="sm"
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add Item
                    </Button>
                  </div>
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
                    className="bg-[#272f6f] hover:bg-[#1f2555] text-white"
                    disabled={isPending}
                  >
                    {isPending ? "Saving..." : "Save Inventory"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-md shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-[#f0f4ff] flex justify-between items-center">
            <h2 className="text-lg font-semibold text-[#272f6f]">
              Current Inventory
            </h2>
          </div>
          <DataTableSelection
            refetch={inventoryRefetch}
            columns={columns}
            data={inventory ?? []}
          />
        </div>

        <div className="bg-white border border-gray-200 rounded-md shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b border-gray-100 bg-[#f0f4ff]">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-3 sm:mb-0">
              Manage Inwards
            </h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      "border-gray-200 w-full sm:w-auto justify-start text-left",
                      dates.length > 0 &&
                        "border-amber-300 bg-amber-50 text-amber-800"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-amber-600" />
                    {dates.length > 0 ? (
                      dates.map((date) => `${format(date, "dd/MM, ")}`)
                    ) : (
                      <span>Filter by dates</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 pointer-events-auto">
                  <Calendar
                    mode="multiple"
                    // @ts-ignore
                    selected={dates}
                    // @ts-ignore
                    onSelect={setDates}
                    className="rounded-md border"
                  />
                </PopoverContent>
              </Popover>
              <Select
                value={selectedFilter}
                onValueChange={(value) => {
                  if (value === "all") {
                    setSelectedFilter("");
                  } else {
                    setSelectedFilter(value);
                  }
                }}
              >
                <SelectTrigger className="border-gray-200 focus:ring-[#272f6f] h-9 w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by item"></SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Items</SelectItem>
                  {filterItems?.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DataTable
            refetch={inwardsRefetch}
            columns={inwardColumns}
            data={filteredInwards ?? []}
          />
        </div>
      </div>
    </div>
  );
}

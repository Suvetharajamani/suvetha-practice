import { ConfirmAction } from "@/components/confirm-action";
import SortingButton from "@/components/sorting-button";
import AutoForm from "@/components/ui/auto-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { toast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { Inventory, Kitchen } from "@anujs.dev/inventory-types-utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import {
  Circle,
  CircleCheckBig,
  Edit2Icon,
  RefreshCcw,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
const assignTokitchenForm = z.object({
  kitchenId: z.string().uuid(),
  inventoryId: z.string().uuid(),
  quantity: z.coerce.number().positive(),
  unit: z.string(),
});

const updateInventoryDto = z.object({
  name: z.string(),
  stock: z.coerce.number(),
});
type AssignToKitchenSchema = z.infer<typeof assignTokitchenForm>;
type UpdateInventorySchema = z.infer<typeof updateInventoryDto>;
export const columns: ColumnDef<Inventory>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Last Updated</SortingButton>;
    },
    accessorKey: "updated_at",
    cell: ({ row, column }) => {
      return (
        <span>{format(row.original.created_at, "dd MMM yyyy HH:mm")}</span>
      );
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Name</SortingButton>;
    },
    accessorKey: "name",
  },
  {
    header({ column }) {
      return <SortingButton column={column}>In Stock</SortingButton>;
    },
    accessorKey: "stock",
  },
  {
    header: "Unit",
    accessorKey: "unit",
  },
  {
    header: "Actions",
    cell: ({ row, table }) => {
      const [open, setOpen] = useState(false);
      const [editOpen, setEditOpen] = useState(false);
      const [deleteOpen, setDeleteOpen] = useState(false);
      const form = useForm<AssignToKitchenSchema>({
        resolver: zodResolver(assignTokitchenForm),
        defaultValues: {
          inventoryId: row.original.id,
          kitchenId: "",
          quantity: 0,
          unit: row.original.unit,
        },
      });
      console.log(row.original.unit);
      const updateForm = useForm<UpdateInventorySchema>({
        resolver: zodResolver(updateInventoryDto),
        values: {
          name: row.original.name,
          stock: row.original.stock,
        },
      });

      const {
        data: kitchens,
        isLoading,
        refetch,
      } = useQuery({
        queryKey: ["kitchens"],
        queryFn: async () => {
          const { data } = await client.get("user/kitchens");
          return data;
        },
        refetchOnWindowFocus: false,
        refetchInterval: false,
      });
      const [selected, setSelected] = useState<string | null>(null);

      const { mutate: transferToKitchen } = useMutation({
        mutationFn: async (values: AssignToKitchenSchema) => {
          const { data } = await client.post("kitchen-inventory/add", values);
          return data;
        },
        onSuccess: () => {
          setOpen(false);
          toast({
            title: "Transfer Complete",
            description: `${row.original.name} has been transferred to kitchen`,
            className: "bg-green-700 text-white",
          });
          refetch();
          // @ts-expect-error sent to the main table
          table.options.meta.refetch();
          form.setValue("quantity", 0);
          form.setValue("kitchenId", "");
          setSelected("");
        },
      });

      function onSubmit(data: AssignToKitchenSchema) {
        transferToKitchen(data);
      }

      const { mutate: deleteInventory } = useMutation({
        mutationFn: async ({ name }: { name: string }) => {
          const { data } = await client.delete(`im/inventory/${name}`);

          return data;
        },
        onSuccess: () => {
          toast({
            className: "bg-green-700 text-white",
            title: "Deleted successfully",
          });
          // @ts-expect-error sent to the main table
          table.options.meta.refetch();
        },
      });
      const { mutate: updateInventory } = useMutation({
        mutationFn: async (values: UpdateInventorySchema) => {
          const { data } = await client.put(
            `im/inventory/${row.original.id}`,
            values
          );
          return data;
        },
        onSuccess: () => {
          toast({
            title: "Inventory Item Updated",
            className: "bg-green-700 text-white",
          });
          setEditOpen(false);
          // @ts-ignore
          table.options.meta.refetch();
        },
      });
      if (isLoading)
        return (
          <Button size={"icon"}>
            <RefreshCcw></RefreshCcw>
          </Button>
        );

      return (
        <div className="justify-center items-center flex gap-5">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant={"outline"}>Assign to kitchen</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign {row.original.name} to kitchen</DialogTitle>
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
                        <FormLabel>Select Kitchen</FormLabel>
                        <FormControl className="">
                          <div className="grid grid-cols-2 gap-4">
                            {kitchens?.map((kitchen: Kitchen) => (
                              <div
                                key={kitchen.id}
                                className={`rounded border p-2 flex flex-col`}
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
                                    <Circle size={16} />
                                  ) : (
                                    <CircleCheckBig
                                      size={16}
                                      className="text-green-700"
                                    />
                                  )}
                                </div>
                                <div className="text-sm pt-3">
                                  Current Stock:{" "}
                                  {kitchen.kitchenInventory.filter(
                                    (x) =>
                                      // @ts-expect-error it does exist but cannot be assigned on the type
                                      x.inventory.name === row.original.name
                                  )[0]?.stock ?? 0}{" "}
                                  {/* {row.original} */}
                                </div>
                              </div>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage></FormMessage>
                      </FormItem>
                    )}
                  ></FormField>
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Quantity
                          <span className="px-3 text-green-500">
                            (Current Quantity: {row.original.stock})
                          </span>
                        </FormLabel>
                        <FormControl className="w-full">
                          <div className="w-full gap-5 flex items-center">
                            <Slider
                              className="w-[70%]"
                              min={0}
                              max={row.original.stock}
                              step={1}
                              onValueChange={(value) => {
                                field.onChange(value[0]);
                              }}
                              value={[field.value]}
                            ></Slider>
                            <Input
                              className={"w-32"}
                              type="number"
                              value={field.value}
                              onChange={field.onChange}
                              max={row.original.stock}
                            ></Input>
                            <p>{row.original.unit}</p>
                          </div>
                        </FormControl>
                        <FormMessage></FormMessage>
                      </FormItem>
                    )}
                  ></FormField>
                  <Button
                    type="submit"
                    disabled={!form.formState.isValid}
                    className="w-full"
                  >
                    Transfer
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant={"outline"} size="icon">
                <Edit2Icon />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit ${row.original.name}</DialogTitle>
              </DialogHeader>
              <AutoForm
                values={{
                  name: row.original.name,
                  stock: row.original.stock,
                  // @ts-expect-error correct type is passed
                  unit: row.original.unit,
                }}
                onSubmit={(values) => {
                  updateInventory(values);
                }}
                formSchema={updateInventoryDto}
              >
                <Button className={"w-full"}>Save</Button>
              </AutoForm>
            </DialogContent>
          </Dialog>
          <ConfirmAction
            onOpenChange={setDeleteOpen}
            open={deleteOpen}
            onConfirm={() => {
              deleteInventory({ name: row.original.name });
            }}
          >
            <Button variant={"destructive"} size={"icon"}>
              <Trash2 />
            </Button>
          </ConfirmAction>
        </div>
      );
    },
  },
];

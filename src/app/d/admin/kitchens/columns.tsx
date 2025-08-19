import { ConfirmAction } from "@/components/confirm-action";
import SortingButton from "@/components/sorting-button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { KitchenInventory } from "@anujs.dev/inventory-types-utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ArrowRightCircle, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const transferToKitchenForm = z.object({
  fromKitchenId: z.string().uuid(),
  toKitchenId: z.string().uuid(),
  inventoryId: z.string().uuid(),
  quantity: z.coerce.number().positive(),
  unit: z.string(),
  reason: z.string().min(3, "Reason must be atleast 3 characters long"),
});
type TransferToKitchenSchema = z.infer<typeof transferToKitchenForm>;

export const columns: ColumnDef<KitchenInventory>[] = [
  {
    header({ column }) {
      return <SortingButton column={column}>Last Updated on</SortingButton>;
    },
    accessorKey: "updated_at",
    cell: ({ row }) => {
      return (
        <span>{format(row.original.updated_at, "dd MMM yyyy - HH:MM")}</span>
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
      return <SortingButton column={column}>Stock</SortingButton>;
    },
    accessorKey: "stock",
  },
  {
    accessorKey: "kitchen",
    enableHiding: true,
  },
  {
    header: "Unit",
    accessorKey: "unit",
  },
  {
    header: "Actions",
    cell: ({ row, table }) => {
      const form = useForm<TransferToKitchenSchema>({
        resolver: zodResolver(transferToKitchenForm),
        defaultValues: {
          fromKitchenId: row.original.kitchen.id,
          toKitchenId: "",
          inventoryId: row.original.id,
          quantity: 0,
          unit: row.original.unit,
          reason: "",
        },
      });
      const [deleteOpen, setDeleteOpen] = useState(false);
      const [open, setOpen] = useState(false);
      const {
        data: kitchens,
        isLoading,
        refetch,
      } = useQuery({
        queryKey: ["kitchen inventories"],
        queryFn: async () => {
          const { data } = await client.get("kitchen-inventory");
          return data;
        },
        select(data) {
          const kitchenMap = new Map();

          data.forEach((item: KitchenInventory) => {
            const kitchenId = item.kitchen.id;
            const kitchenName = item.kitchen.name;

            if (row.original.kitchen.id !== kitchenId) {
              kitchenMap.set(kitchenId, { id: kitchenId, name: kitchenName });
            }
          });

          return Array.from(kitchenMap.values());
        },
      });

      const { mutate: transferToKitchen } = useMutation({
        mutationFn: async (values: TransferToKitchenSchema) => {
          const { data } = await client.post(
            "kitchen-inventory/transfer",
            values
          );
          return data;
        },
        onSuccess: () => {
          toast({
            title: "Transfer Complete",
            className: "bg-green-700 text-white",
          });
          refetch();
          // @ts-expect-error sent to the main table
          table.options.meta.refetch();
          form.setValue("quantity", 0);
          form.setValue("toKitchenId", "");
          form.reset();
          setOpen(false);
        },
      });

      function onSubmit(data: TransferToKitchenSchema) {
        transferToKitchen(data);
      }

      const { mutate: deleteFromKitchen } = useMutation({
        mutationFn: async (id: string) => {
          const { data } = await client.delete(`kitchen-inventory/ki/${id}`);

          return data;
        },
        onSuccess: () => {
          toast({
            title: "Deleted successfully",
            className: "bg-green-700 text-white",
          });
          // @ts-ignore
          table.options.meta.refetch();
        },
      });

      return (
        <div className="flex justify-center gap-4 items-ccenter">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant={"outline"}>Transfer</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Transfer Inventory</DialogTitle>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      name="toKitchenId"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            {/* @ts-ignore */}
                            Transfer {row.original.name} between Kitchens
                          </FormLabel>
                          <div className="flex gap-5 items-center justify-between">
                            <Input
                              value={row.original.kitchen.name}
                              disabled
                            ></Input>
                            <ArrowRightCircle
                              size={30}
                              className="w-20 text-green-500"
                            ></ArrowRightCircle>
                            <FormControl className="">
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Kitchen"></SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                  {kitchens?.map((kitchen: any) => (
                                    <SelectItem
                                      key={kitchen.id}
                                      value={kitchen.id}
                                    >
                                      {kitchen.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormControl>
                          </div>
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
                                  console.log(value);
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
                    <FormField
                      control={form.control}
                      name="reason"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reason for transfer</FormLabel>
                          <FormControl className="w-full">
                            <Input {...field}></Input>
                          </FormControl>
                          <FormMessage></FormMessage>
                        </FormItem>
                      )}
                    ></FormField>
                    <Button
                      disabled={!form.formState.isValid}
                      className="w-full"
                    >
                      Transfer Now
                    </Button>
                  </form>
                </Form>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <ConfirmAction
            onConfirm={() => {
              // @ts-ignore
              deleteFromKitchen(row.original.kid);
            }}
            onOpenChange={setDeleteOpen}
            open={deleteOpen}
          >
            <Button variant={"destructive"} size="icon">
              <Trash2Icon />
            </Button>
          </ConfirmAction>
        </div>
      );
    },
  },
];

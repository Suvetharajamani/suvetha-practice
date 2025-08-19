import { ConfirmAction } from "@/components/confirm-action";
import SortingButton from "@/components/sorting-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Form,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MultiSelection } from "@/components/ui/multi-selection";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { FoodType, Menu } from "@anujs.dev/inventory-types-utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Edit2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
const FoodTypeEnum = z.nativeEnum(FoodType);

const updateMenuSchema = z.object({
  name: z.string(),
  type: z.array(FoodTypeEnum),
  publishDate: z.date(),
});
type UpdateMenuSchema = z.infer<typeof updateMenuSchema>;

export const columns: ColumnDef<Menu>[] = [
  {
    header({ column }) {
      return <SortingButton column={column}>Added On</SortingButton>;
    },
    accessorKey: "created_at",
    cell: ({ row }) => {
      return (
        <span>{format(row.original.created_at, "MMM d, yyyy h:mm a")}</span>
      );
    },
  },
  {
    header({ column }) {
      return <SortingButton column={column}>Food Name</SortingButton>;
    },
    accessorKey: "name",
  },

  {
    header({ column }) {
      return <SortingButton column={column}>Type</SortingButton>;
    },
    accessorKey: "type",
    cell: ({ row }) => {
      return (
        <div className="gap-3 flex items-center">
          {row.original.type.map((type) => (
            <Badge
              key={type}
              variant={"outline"}
              className="capitalize rounded-full"
            >
              {type}
            </Badge>
          ))}
        </div>
      );
    },
  },

  {
    header({ column }) {
      return <SortingButton column={column}>Publish Date</SortingButton>;
    },
    accessorKey: "publishDate",
    cell: ({ row }) => {
      return <span>{format(row.original.publishDate, "MMM d, yyyy")}</span>;
    },
  },

  {
    header: "Actions",
    accessorKey: "updated_at",
    cell: ({ row, table }) => {
      const router = useRouter();
      const [open, setOpen] = useState(false);
      const [del, setDel] = useState(false);
      const form = useForm<UpdateMenuSchema>({
        resolver: zodResolver(updateMenuSchema),
        defaultValues: {
          name: row.original.name,
          type: row.original.type,
          publishDate: row.original.publishDate,
        },
      });
      const { mutate: updateMenu } = useMutation({
        mutationFn: async (values: UpdateMenuSchema) => {
          const { data } = await client.put(`menu/${row.original.id}`, values);
          return data;
        },
        onSuccess: () => {
          // @ts-expect-error it is being passed form the table.
          table.options.meta.refetch();
          toast({
            title: "Updated Menu",
            className: "bg-green-700 text-white",
          });
          setOpen(false);
          router.refresh();
        },
      });

      const { mutate: deleteMenu } = useMutation({
        mutationFn: async () => {
          const { data } = await client.delete(`menu/${row.original.id}`);
          return data;
        },
        onSuccess: () => {
          // @ts-expect-error it is being passed form the table.
          table.options.meta.refetch();
          toast({
            title: "Deleted Menu",
            className: "bg-green-700 text-white",
          });
          setDel(false);
        },
      });

      function onSubmit(values: UpdateMenuSchema) {
        updateMenu(values);
      }
      return (
        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant={"outline"} size={"icon"}>
                <Edit2 />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Update {row.original.name}</SheetTitle>
              </SheetHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>Food Name</FormLabel>
                          <FormControl>
                            <Input {...field}></Input>
                          </FormControl>
                          <FormMessage></FormMessage>
                        </FormItem>
                      );
                    }}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>Food Type</FormLabel>
                          <FormControl>
                            <MultiSelection
                              onValueSelected={field.onChange}
                              value={field.value}
                              options={[
                                {
                                  label: "Breakfast",
                                  value: FoodType.BREAKFAST,
                                },
                                {
                                  label: "Lunch",
                                  value: FoodType.LUNCH,
                                },
                                {
                                  label: "Dinner",
                                  value: FoodType.DINNER,
                                },
                              ]}
                            ></MultiSelection>
                          </FormControl>
                          <FormMessage></FormMessage>
                        </FormItem>
                      );
                    }}
                  />
                  <FormField
                    control={form.control}
                    name="publishDate"
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>Select a date</FormLabel>
                          <FormControl>
                            <DatePicker
                              date={field.value}
                              setDate={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      );
                    }}
                  ></FormField>
                  <Button className="w-full" type="submit">
                    Update
                  </Button>
                </form>
              </Form>
            </SheetContent>
          </Sheet>

          <ConfirmAction
            open={del}
            onOpenChange={setDel}
            onConfirm={deleteMenu}
          >
            <Button variant={"destructive"}>
              <Trash2 />
            </Button>
          </ConfirmAction>
        </div>
      );
    },
  },
];

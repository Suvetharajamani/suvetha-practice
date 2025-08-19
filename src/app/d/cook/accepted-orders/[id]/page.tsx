"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import client from "@/lib/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  KitchenInventory,
  Order,
  OrderStatus,
} from "@anujs.dev/inventory-types-utils";
import {
  ArrowLeft,
  FileText,
  Plus,
  RefreshCcw,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";

const formSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  description: z.string().optional(),
  usedIngredients: z
    .array(
      z.object({
        inventoryId: z.string().min(1, "Select inventory item"),
        quantity: z.coerce.number().gt(0, "Quantity must be greater than 0"),
        description: z.string().optional(),
      })
    )
    .optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function CookUpdateOrderPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const { toast } = useToast();

  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery<Order>({
    queryKey: ["order", id],
    queryFn: async () => {
      const { data } = await client.get(`/order/${id}`);
      return data;
    },
  });

  const { data: inventoryList, isLoading: loadingInventory } = useQuery({
    queryKey: ["kitchen-inventory"],
    queryFn: async () => {
      const { data } = await client.get("/kitchen-inventory/me");
      return data;
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: OrderStatus.PREPARING,
      description: "",
      usedIngredients: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "usedIngredients",
  });

  useEffect(() => {
    if (order) {
      form.reset({
        status: order.status,
        description: order.description ?? "",
        usedIngredients: [],
      });
    }
  }, [order, form]);

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: FormData) => {
      await client.patch(`/order/${id}/progress`, data);
    },
    onSuccess: () => {
      toast({
        title: "Order updated successfully",
        className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
      queryClient.invalidateQueries({ queryKey: ["accepted-orders"] });
      refetch();
    },
    // onError: (err) => {
    //   toast({
    //     title: "Failed to update order",
    //     variant: "destructive",
    //   });
    // },
  });

  function getStatusColor(status: OrderStatus) {
    switch (status) {
      case OrderStatus.PENDING:
        return "bg-amber-100 text-amber-800 border-amber-200";
      case OrderStatus.ACCEPTED:
        return "bg-blue-100 text-blue-800 border-blue-200";
      case OrderStatus.PREPARING:
        return "bg-orange-100 text-orange-800 border-orange-200";
      case OrderStatus.COMPLETED:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case OrderStatus.DELIVERED:
        return "bg-green-100 text-green-800 border-green-200";
      case OrderStatus.CANCELLED:
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  }

  if (isLoading || loadingInventory) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="mb-6">
          <Skeleton className="h-8 w-[200px]" />
          <Skeleton className="h-4 w-[300px] mt-2" />
        </div>
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <Skeleton className="h-5 w-[150px]" />
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          </CardContent>
          <CardFooter className="border-t border-gray-100 p-4">
            <Skeleton className="h-9 w-[120px] ml-auto" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!order || error) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">Failed to load order</p>
          <p className="text-sm text-red-600 mb-4">
            Please try refreshing the page or contact support if the problem
            persists.
          </p>
          <div className="flex justify-center gap-3">
            <Button
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => router.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
            </Button>
            <Button
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => refetch()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const readonly =
    order.status === OrderStatus.DELIVERED ||
    order.status === OrderStatus.CANCELLED;

  function getAvailableStatusOptions(
    currentStatus: OrderStatus
  ): OrderStatus[] {
    switch (currentStatus) {
      case OrderStatus.PENDING:
        return [OrderStatus.PENDING, OrderStatus.ACCEPTED];
      case OrderStatus.ACCEPTED:
        return [
          OrderStatus.ACCEPTED,
          OrderStatus.PREPARING,
          OrderStatus.CANCELLED,
        ];
      case OrderStatus.PREPARING:
        return [
          OrderStatus.PREPARING,
          OrderStatus.COMPLETED,
          OrderStatus.CANCELLED,
        ];
      case OrderStatus.COMPLETED:
        return [
          OrderStatus.COMPLETED,
          OrderStatus.DELIVERED,
          OrderStatus.CANCELLED,
        ];
      case OrderStatus.DELIVERED:
        return [OrderStatus.DELIVERED];
      case OrderStatus.CANCELLED:
        return [OrderStatus.CANCELLED];
      default:
        return Object.values(OrderStatus);
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="mb-6">
        <Link
          href="/d/cook/accepted-orders"
          className="text-emerald-700 hover:text-emerald-800 flex items-center text-sm font-medium"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Accepted Orders
        </Link>
        <h1 className="text-2xl font-bold text-emerald-800 mt-2">
          Update Order
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Order #{order.id.slice(0, 8).toUpperCase()} •{" "}
          {format(new Date(order.created_at), "PPpp")}
        </p>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg font-semibold text-emerald-800">
                Order Details
              </CardTitle>
              <CardDescription className="text-gray-500">
                Update the status and track ingredients used
              </CardDescription>
            </div>
            <Badge className={getStatusColor(order.status)}>
              {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form
            onSubmit={form.handleSubmit((data) => mutate(data))}
            className="space-y-6"
          >
            <div
              className={`grid grid-cols-1 ${
                order.deliverAt ? "md:grid-cols-4" : "md:grid-cols-3"
              } gap-4 bg-gray-50 p-4 rounded-md border border-gray-100`}
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-gray-500">Meal Type</p>
                <p className="font-medium capitalize text-emerald-700">
                  {order.foodType.toLowerCase()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-gray-500">User</p>
                <div className="font-medium text-emerald-700 flex items-center">
                  <User className="h-3.5 w-3.5 mr-1 text-gray-400" />
                  {order.user?.name}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-gray-500">
                  Last Updated
                </p>
                <p className="font-medium text-emerald-700">
                  {format(new Date(order.updated_at), "PPpp")}
                </p>
              </div>
              {order.deliverAt && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500">Dine In</p>
                  <Badge className="font-medium capitalize ">
                    {order.deliverAt.toLowerCase()}
                  </Badge>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium text-emerald-700">
                Order Items
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(order.orderDetails).map(
                  ([category, details]) =>
                    // @ts-ignore
                    details.items.length > 0 && (
                      <div
                        key={category}
                        className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                      >
                        <p className="font-medium text-sm text-emerald-800 mb-2">
                          {category}
                        </p>
                        <ul className="space-y-1">
                          {/* @ts-ignore */}
                          {details.items.map((item, index) => (
                            <li
                              key={index}
                              className="flex justify-between text-sm"
                            >
                              <span>{item.menu}</span>
                              <span className="text-amber-600 font-medium">
                                x{item.count}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="status"
                className="text-sm font-medium text-emerald-700"
              >
                Order Status
              </Label>
              <Select
                value={form.watch("status")}
                disabled={readonly}
                onValueChange={(value) =>
                  form.setValue("status", value as OrderStatus)
                }
              >
                <SelectTrigger className="border-gray-200 focus:ring-emerald-500">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableStatusOptions(order.status).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {readonly && (
                <p className="text-xs text-amber-600 italic">
                  This order is {order.status.toLowerCase()} and cannot be
                  modified
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="description"
                className="text-sm font-medium text-emerald-700"
              >
                Cook Notes
              </Label>
              <Textarea
                placeholder="e.g. Heating oil, waiting for delivery..."
                className="min-h-[80px] border-gray-200 focus:ring-emerald-500"
                disabled={readonly}
                {...form.register("description")}
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium text-emerald-700">
                  Ingredients Used
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={readonly}
                  onClick={() => append({ inventoryId: "", quantity: 1 })}
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Issues
                </Button>
              </div>

              {fields.length === 0 && (
                <p className="text-sm text-gray-500 italic bg-gray-50 p-3 rounded-md border border-gray-200">
                  No issues added yet. Click "Add Issues" to track inventory
                  usage.
                </p>
              )}

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="border border-gray-200 p-4 rounded-lg space-y-4 bg-gray-50"
                  >
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-12 md:col-span-5">
                        <Label className="text-xs text-gray-500">
                          Inventory Item
                        </Label>
                        <Select
                          value={form.watch(
                            `usedIngredients.${index}.inventoryId`
                          )}
                          onValueChange={(value) =>
                            form.setValue(
                              `usedIngredients.${index}.inventoryId`,
                              value
                            )
                          }
                        >
                          <SelectTrigger className="border-gray-200 focus:ring-emerald-500">
                            <SelectValue placeholder="Select item" />
                          </SelectTrigger>
                          <SelectContent>
                            {inventoryList
                              ?.sort(
                                (
                                  a: { inventory: { name: string } },
                                  b: { inventory: { name: string } }
                                ) =>
                                  a.inventory.name
                                    .toLowerCase()
                                    .localeCompare(
                                      b.inventory.name.toLowerCase()
                                    )
                              )
                              .map((item: KitchenInventory) => (
                                <SelectItem
                                  key={item.id}
                                  value={item.inventory.id}
                                >
                                  {item.inventory.name} (Stock: {item.stock}{" "}
                                  {item.unit})
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="col-span-6 md:col-span-3">
                        <Label className="text-xs text-gray-500">
                          Quantity
                        </Label>
                        <Input
                          type="number"
                          step={0.01}
                          className="border-gray-200 focus:ring-emerald-500"
                          {...form.register(
                            `usedIngredients.${index}.quantity`
                          )}
                        />
                      </div>

                      <div className="col-span-6 md:col-span-4 flex items-end">
                        <Button
                          disabled={readonly}
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Remove
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-gray-500">
                        Usage Description
                      </Label>
                      <Textarea
                        disabled={readonly}
                        placeholder="e.g. Used for marination"
                        className="border-gray-200 focus:ring-emerald-500"
                        {...form.register(
                          `usedIngredients.${index}.description`
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100">
              <Button
                type="submit"
                disabled={isPending || readonly}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isPending ? "Saving..." : "Update Order"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {order.ingredientUsageLogs && order.ingredientUsageLogs.length > 0 && (
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
            <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
              <FileText className="mr-2 h-5 w-5 text-emerald-600" />
              Ingredient Usage Log
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {order.ingredientUsageLogs.map((log: any) => (
              <div
                key={log.id}
                className="border border-gray-200 rounded-md px-4 py-3 flex flex-col sm:flex-row justify-between sm:items-center hover:bg-gray-50"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-emerald-700">
                    {log.inventory.name}{" "}
                    <span className="text-gray-600 font-normal">
                      ({log.quantity} {log.inventory.unit})
                    </span>
                  </p>
                  <p className="text-xs text-gray-500">
                    Used by <span className="font-medium">{log.user.name}</span>{" "}
                    for {log.description} on{" "}
                    {format(new Date(log.usedAt), "PPp")}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

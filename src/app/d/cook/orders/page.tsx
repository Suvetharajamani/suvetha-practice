"use client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import client from "@/lib/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Clock, Package, RefreshCcw, User } from "lucide-react";
import { Order } from "@anujs.dev/inventory-types-utils";
import { LoadingButton } from "@/components/ui/loading-button";

export default function CookOrdersPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    data: orders,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Order[]>({
    queryKey: ["all-orders"],
    queryFn: async () => {
      const { data } = await client.get("order");
      return data;
    },
    refetchInterval: 5000,
  });

  const { mutate: acceptOrder, isPending: isAccepting } = useMutation({
    mutationFn: async (orderId: string) => {
      return client.patch(`order/${orderId}/accept`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-orders"] });
      toast({
        title: "Order Accepted",
        description: "Order successfully accepted",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        className: "bg-green-700 text-white",
      });
    },
    // onError: () => {
    //   toast({
    //     title: "Error",
    //     description: "Accept failed. Please try again.",
    //     variant: "destructive",
    //   });
    // },
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        <Skeleton className="h-8 w-[200px]" />
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-gray-200 shadow-sm">
            <CardHeader className="bg-gray-50 border-b border-gray-100">
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-3 w-[200px]" />
            </CardHeader>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full" />
            </CardContent>
            <CardFooter className="border-t border-gray-100 p-4">
              <Skeleton className="h-9 w-[120px]" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">Failed to load orders</p>
          <p className="text-sm text-red-600 mb-4">
            Please check your connection and try again
          </p>
          <LoadingButton
            variant="outline"
            className="border-red-200 text-red-700 hover:bg-red-50"
            onClick={() => refetch()}
          >
            <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
          </LoadingButton>
        </div>
      </div>
    );
  }

  const pendingOrders = orders?.filter((order) => !order.isAccepted) || [];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Pending Orders
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Accept and manage new orders for your kitchen
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className="text-sm bg-amber-50 border-amber-200 text-amber-800 px-3 py-1"
          >
            <Clock className="mr-1 h-3.5 w-3.5" />
            {pendingOrders.length} Pending
          </Badge>
          <LoadingButton
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            loading={isRefetching}
            className="border-gray-200"
          >
            <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
          </LoadingButton>
        </div>
      </div>

      {pendingOrders.length === 0 ? (
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Package className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No pending orders
            </h3>
            <p className="text-gray-500 max-w-md text-center">
              All current orders have been accepted or there are no new orders
              at this time
            </p>
            <LoadingButton
              variant="outline"
              className="mt-6 border-gray-200"
              onClick={() => refetch()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" /> Check Again
            </LoadingButton>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {pendingOrders.map((order) => (
            <Card
              key={order.id}
              className="hover:shadow-md transition-shadow border-gray-200 shadow-sm"
            >
              <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-emerald-800">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </CardTitle>
                    <CardDescription className="mt-1 text-gray-500">
                      {format(new Date(order.created_at), "PPpp")}
                    </CardDescription>
                  </div>
                  <Badge className="bg-amber-100 text-amber-800 border-amber-200">
                    {order.status.toLowerCase()}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-xs text-gray-500">Meal Type</p>
                    <p className="font-medium capitalize text-emerald-700">
                      {order.foodType.toLowerCase()}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-xs text-gray-500">Last Updated</p>
                    <p className="font-medium text-emerald-700">
                      {format(new Date(order.updated_at), "PPpp")}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-xs text-gray-500">User</p>
                    <div className="font-medium text-emerald-700 flex items-center">
                      <User className="h-3.5 w-3.5 mr-1 text-gray-400" />
                      {order.user.name}
                    </div>
                  </div>
                </div>
                {order.deliverAt && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-gray-50 p-3 rounded-md">
                      <p className="text-xs text-gray-500">Dine In</p>
                      <p className="font-medium capitalize text-emerald-700">
                        {order.deliverAt.toLowerCase()}
                      </p>
                    </div>
                  </div>
                )}

                {order.description && (
                  <div className="bg-amber-50 p-3 rounded-md border border-amber-100">
                    <p className="text-sm text-amber-700 italic">
                      <span className="font-medium">Note:</span>{" "}
                      {order.description}
                    </p>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm font-medium text-emerald-700 mb-3">
                    Order Items
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(order.orderDetails).map(
                      ([category, details]) =>
                        details.items.length > 0 && (
                          <div
                            key={category}
                            className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                          >
                            <p className="font-medium text-sm text-emerald-800 mb-2">
                              {category}
                            </p>
                            <ul className="space-y-1">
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
              </CardContent>

              <CardFooter className="border-t border-gray-100 p-4 bg-gray-50">
                <LoadingButton
                  onClick={() => acceptOrder(order.id)}
                  disabled={isAccepting}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {isAccepting ? "Accepting..." : "Accept Order"}
                </LoadingButton>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

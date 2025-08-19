"use client";

import { Button } from "@/components/ui/button";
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
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { ChefHat, Clock, Package, RefreshCcw, User } from "lucide-react";
import { Order } from "@anujs.dev/inventory-types-utils";
import { LoadingButton } from "@/components/ui/loading-button";

export default function CookAcceptedOrdersPage() {
  const { toast } = useToast();
  const {
    data: orders,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Order[]>({
    queryKey: ["accepted-orders"],
    queryFn: async () => {
      const { data } = await client.get(`order/accepted`);
      return data;
    },
    refetchInterval: 5000,
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        <Skeleton className="h-8 w-[200px]" />
        <div className="grid gap-4">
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
          <Button
            onClick={() => refetch()}
            variant="outline"
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Accepted Orders
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and process your kitchen's accepted orders
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-3 py-1">
            <Clock className="mr-1 h-3.5 w-3.5" />
            {orders?.length} {orders?.length === 1 ? "Order" : "Orders"}
          </Badge>
          <LoadingButton
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            loading={isRefetching}
            className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
          >
            <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
          </LoadingButton>
        </div>
      </div>

      {orders?.length === 0 ? (
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Package className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No accepted orders
            </h3>
            <p className="text-gray-500 max-w-md text-center">
              There are no orders currently assigned to your kitchen
            </p>
            <Button
              variant="outline"
              className="mt-6 border-gray-200 text-emerald-700 hover:bg-emerald-50"
              onClick={() => refetch()}
            >
              <RefreshCcw className="mr-2 h-4 w-4" /> Check Again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orders?.map((order) => (
            <Link key={order.id} href={`/d/cook/accepted-orders/${order.id}`}>
              <Card className="border-gray-200 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all">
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
                    <Badge
                      className={
                        order.status === "ACCEPTED"
                          ? "bg-blue-100 text-blue-800 border-blue-200"
                          : order.status === "PREPARING"
                          ? "bg-orange-100 text-orange-800 border-orange-200"
                          : "bg-emerald-100 text-emerald-800 border-emerald-200"
                      }
                    >
                      {order.status.charAt(0) +
                        order.status.slice(1).toLowerCase()}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-gray-50 p-3 rounded-md">
                      <p className="text-xs text-gray-500">Meal Type</p>
                      <Badge className="font-medium capitalize ">
                        {order.foodType.toLowerCase()}
                      </Badge>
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
                        <Badge variant={"warning"}>{order.user?.name}</Badge>
                      </div>
                    </div>
                    {order.deliverAt && (
                      <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-xs text-gray-500">Dine In</p>
                        <Badge className="font-medium capitalize ">
                          {order.deliverAt.toLowerCase()}
                        </Badge>
                      </div>
                    )}
                  </div>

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
                  <div className="flex items-center text-sm text-emerald-700">
                    <ChefHat className="h-4 w-4 mr-2" />
                    <span>Click to view order details and update status</span>
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

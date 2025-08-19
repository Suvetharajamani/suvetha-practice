"use client";

import client from "@/lib/client";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, RefreshCcw, ChevronRight, History } from "lucide-react";
import { Order } from "@anujs.dev/inventory-types-utils";
import {
  getProgressColor,
  getStatusColor,
  getStatusProgress,
} from "@/lib/status-progress";
import { LoadingButton } from "@/components/ui/loading-button";

export default function MyOrderHistoryPage() {
  const {
    data: orders,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Order[]>({
    queryKey: ["orders-history"],
    queryFn: async () => {
      const { data } = await client.get("order/mine/history");
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Skeleton className="h-8 w-[200px] mb-6" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="mb-4">
            <Skeleton className="h-[200px] w-full rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load order history
          </p>
          <p className="text-sm text-red-600 mb-4">
            Please check your connection and try again
          </p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-6">
          Order History
        </h1>
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <History className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No order history found
            </h3>
            <p className="text-gray-500 max-w-md text-center mb-4">
              You don't have any past orders yet. Once you complete orders, they
              will appear here.
            </p>
            <Button className="bg-emerald-600 hover:bg-emerald-700" asChild>
              <Link href="/d/user/dashboard/orders/new">Place an Order</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">Order History</h1>
          <p className="text-sm text-gray-500 mt-1">
            View your past orders and their details
          </p>
        </div>
        <LoadingButton
          variant="outline"
          loading={isRefetching}
          onClick={() => refetch()}
          className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
        </LoadingButton>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const progress = getStatusProgress(order.status);
          const statusColor = getStatusColor(order.status);
          const progressColor = getProgressColor(order.status);

          return (
            <Card
              key={order.id}
              className="border-gray-200 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all"
            >
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="font-semibold text-lg text-emerald-800">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </h2>
                    <div className="text-sm text-gray-500">
                      {format(
                        new Date(order.created_at),
                        "dd MMM yyyy hh:mm aa"
                      )}{" "}
                      •{" "}
                      <span className="capitalize">
                        {order.foodType.toLowerCase()}
                      </span>{" "}
                      {order.deliverAt && (
                        <>
                          •{" "}
                          <Badge className="capitalize">
                            {order.deliverAt?.toLowerCase()}
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>
                  <Badge className={statusColor}>
                    {order.status.charAt(0) +
                      order.status.slice(1).toLowerCase()}
                  </Badge>
                </div>

                {order.description && (
                  <div className="mb-4 bg-amber-50 p-3 rounded-md border border-amber-100">
                    <p className="text-sm italic text-amber-700">
                      <span className="font-medium">Cook note:</span> "
                      {order.description}"
                    </p>
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="font-medium text-emerald-700 mb-2">
                    Order Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(order.orderDetails).map(
                      ([category, details]) =>
                        details.items.length > 0 && (
                          <div
                            key={category}
                            className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                          >
                            <h4 className="text-sm font-semibold text-emerald-800 mb-2">
                              {category}
                            </h4>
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

                {order.status === "COMPLETED" && (
                  <div className="mb-4">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-2 bg-emerald-500 transition-all"
                        style={{ width: "100%" }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Order Placed</span>
                      <span>Accepted</span>
                      <span>Preparing</span>
                      <span>Completed</span>
                    </div>
                  </div>
                )}

                {order.status === "CANCELLED" && (
                  <div className="mb-4 bg-red-50 p-3 rounded-md border border-red-200">
                    <p className="text-sm text-red-700 flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      This order was cancelled
                    </p>
                  </div>
                )}

                <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-2">
                  <div className="text-sm text-gray-600">
                    <span>Completed on: </span>
                    <span className="font-medium">
                      {format(new Date(order.updated_at), "dd MMM yyyy")}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <Link href={`/d/user/dashboard/orders/status/${order.id}`}>
                      View Details <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingButton } from "@/components/ui/loading-button";
import { Skeleton } from "@/components/ui/skeleton";
import client from "@/lib/client";
import {
  getProgressColor,
  getStatusColor,
  getStatusIcon,
  getStatusProgress,
} from "@/lib/status-progress";
import { type Order, OrderStatus } from "@anujs.dev/inventory-types-utils";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Package,
  RefreshCcw,
  Truck,
  XCircle,
  ChefHat,
} from "lucide-react";
import Link from "next/link";

export default function AdminCurrentOrdersPage() {
  const {
    data: orders,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data } = await client.get("order/mine");
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Skeleton className="h-8 w-[150px] mb-6" />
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
          <p className="text-red-700 font-medium mb-2">Failed to load orders</p>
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
          Current Orders
        </h1>
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Package className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No orders found
            </h3>
            <p className="text-gray-500 max-w-md text-center mb-4">
              There are no current orders in the system.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-emerald-800">Current Orders</h1>
        <LoadingButton
          loading={isRefetching}
          variant="outline"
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

                {order.status !== OrderStatus.CANCELLED && (
                  <div className="mb-4">
                    <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                      <div
                        className={`h-2.5 transition-all duration-300 ${progressColor}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs mt-1">
                      <span
                        className={
                          order.status === OrderStatus.PENDING
                            ? "text-amber-600 font-medium"
                            : "text-gray-500"
                        }
                      >
                        Order Placed
                      </span>
                      <span
                        className={
                          order.status === OrderStatus.ACCEPTED
                            ? "text-emerald-600 font-medium"
                            : "text-gray-500"
                        }
                      >
                        Accepted
                      </span>
                      <span
                        className={
                          order.status === OrderStatus.PREPARING
                            ? "text-orange-600 font-medium"
                            : "text-gray-500"
                        }
                      >
                        Preparing
                      </span>
                      <span
                        className={
                          order.status === OrderStatus.COMPLETED
                            ? "text-blue-600 font-medium"
                            : "text-gray-500"
                        }
                      >
                        Completed
                      </span>
                      <span
                        className={
                          order.status === OrderStatus.DELIVERED
                            ? "text-green-600 font-medium"
                            : "text-gray-500"
                        }
                      >
                        Delivered
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-2">
                  <div></div>
                  {/* <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Status:</span>
                    <div className="flex items-center ">
                      {getStatusIcon(order.status)}
                      <span>
                        {order.status === OrderStatus.DELIVERED
                          ? "Delivered"
                          : order.status === OrderStatus.CANCELLED
                          ? "Cancelled"
                          : order.status === OrderStatus.COMPLETED
                          ? "Completed"
                          : order.status === OrderStatus.PREPARING
                          ? "Preparing"
                          : order.isAccepted
                          ? "Accepted"
                          : "Pending"}
                      </span>
                    </div>
                  </div> */}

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

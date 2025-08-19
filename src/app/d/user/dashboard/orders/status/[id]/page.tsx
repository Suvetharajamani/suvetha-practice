"use client";

import client from "@/lib/client";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
  ArrowLeft,
  Package,
  ChefHat,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import {
  getStatusColor,
  getStatusProgress,
  getStatusIcon,
} from "@/lib/status-progress";
import { type Order, OrderStatus } from "@anujs.dev/inventory-types-utils";

function getOrderStatusDisplay(order: Order) {
  if (order.status === OrderStatus.CANCELLED) {
    return {
      icon: <XCircle className="h-5 w-5 text-red-500" />,
      text: "Order Cancelled",
      bgClass: "bg-red-50",
      iconBgClass: "bg-red-100",
      textClass: "text-red-700",
    };
  }

  if (order.status === OrderStatus.DELIVERED) {
    return {
      icon: <Package className="h-5 w-5 text-green-500" />,
      text: "Order Delivered",
      bgClass: "bg-green-50",
      iconBgClass: "bg-green-100",
      textClass: "text-green-700",
    };
  }

  if (order.status === OrderStatus.COMPLETED) {
    return {
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
      text: "Order Completed",
      bgClass: "bg-emerald-50",
      iconBgClass: "bg-emerald-100",
      textClass: "text-emerald-700",
    };
  }

  if (order.status === OrderStatus.PREPARING) {
    return {
      icon: <ChefHat className="h-5 w-5 text-orange-500" />,
      text: "Order Preparing",
      bgClass: "bg-orange-50",
      iconBgClass: "bg-orange-100",
      textClass: "text-orange-700",
    };
  }

  if (order.status === OrderStatus.ACCEPTED) {
    return {
      icon: <CheckCircle2 className="h-5 w-5 text-blue-500" />,
      text: "Order Accepted",
      bgClass: "bg-blue-50",
      iconBgClass: "bg-blue-100",
      textClass: "text-blue-700",
    };
  }

  // PENDING or any other status
  return {
    icon: <Clock className="h-5 w-5 text-amber-500" />,
    text: "Pending Acceptance",
    bgClass: "bg-amber-50",
    iconBgClass: "bg-amber-100",
    textClass: "text-amber-700",
  };
}

export default function Page() {
  const { id } = useParams();
  const {
    data: order,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery<Order>({
    queryKey: ["orders", id],
    queryFn: async () => {
      const { data } = await client.get(`order/${id}`);
      return data;
    },
    refetchInterval: 3e5,
  });

  if (isLoading) {
    return (
      <div className="p-3 sm:p-6 max-w-4xl mx-auto">
        <div className="mb-4 flex items-center">
          <Link
            href="/d/user/dashboard/orders/current"
            className="text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span className="text-sm">Back to Orders</span>
          </Link>
        </div>
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-emerald-50 border-b border-gray-200 p-4 sm:p-6">
            <Skeleton className="h-7 sm:h-8 w-36 sm:w-48" />
            <Skeleton className="h-4 w-28 sm:w-32 mt-2" />
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-4 sm:space-y-6">
              <Skeleton className="h-2 w-full rounded-full" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-3 sm:space-y-4">
                  <Skeleton className="h-5 w-32" />
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Skeleton className="h-4 w-20 sm:w-24" />
                      <Skeleton className="h-4 w-24 sm:w-32" />
                    </div>
                    <div className="flex justify-between">
                      <Skeleton className="h-4 w-20 sm:w-24" />
                      <Skeleton className="h-4 w-24 sm:w-32" />
                    </div>
                  </div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              </div>
              <Skeleton className="h-6 w-32 mt-4" />
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-12 w-full rounded-lg" />
              </div>
              <div className="flex justify-center sm:justify-end">
                <Skeleton className="h-9 sm:h-10 w-36 sm:w-40 rounded-lg" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 sm:p-6 max-w-4xl mx-auto">
        <div className="mb-4 flex items-center">
          <Link
            href="/d/user/dashboard/orders/current"
            className="text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span className="text-sm">Back to Orders</span>
          </Link>
        </div>
        <Card className="border-red-200 shadow-sm">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col items-center justify-center text-center py-6 sm:py-10">
              <AlertCircle className="h-10 sm:h-12 w-10 sm:w-12 text-red-500 mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-red-800 mb-2">
                Error Loading Order
              </h3>
              <p className="text-red-600 mb-4 sm:mb-6">
                We couldn't load the order details. Please try again.
              </p>
              <Button
                onClick={() => refetch()}
                variant="outline"
                className="border-red-200 text-red-700 hover:bg-red-50"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-3 sm:p-6 max-w-4xl mx-auto">
        <div className="mb-4 flex items-center">
          <Link
            href="/d/user/dashboard/orders/current"
            className="text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span className="text-sm">Back to Orders</span>
          </Link>
        </div>
        <Card className="border-amber-200 shadow-sm">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col items-center justify-center text-center py-6 sm:py-10">
              <AlertCircle className="h-10 sm:h-12 w-10 sm:w-12 text-amber-500 mb-3 sm:mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-amber-800 mb-2">
                Order Not Found
              </h3>
              <p className="text-amber-600 mb-4 sm:mb-6">
                The order you're looking for doesn't exist or may have been
                removed.
              </p>
              <Button
                onClick={() => window.history.back()}
                variant="outline"
                className="border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = getStatusProgress(order.status);
  const statusColor = getStatusColor(order.status);
  const statusIcon = getStatusIcon(order.status);
  const statusDisplay = getOrderStatusDisplay(order);

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <div className="mb-4 flex items-center">
        <Link
          href="/d/user/dashboard/orders/current"
          className="text-emerald-600 hover:text-emerald-700 flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span className="text-sm">Back to Orders</span>
        </Link>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-0">
            <div>
              <CardTitle className="text-xl sm:text-2xl font-bold text-emerald-800">
                Order Details
              </CardTitle>
              <p className="text-sm text-emerald-600 mt-1">ID: {order.id}</p>
            </div>
            <Badge
              className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize flex items-center gap-1.5 self-start sm:self-auto ${statusColor}`}
              variant="outline"
            >
              {statusIcon}
              {order.status.toLowerCase()}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          {/* Order Status Section - Styled like the image */}
          <div className="mb-6">
            <h3 className="text-base font-medium text-gray-700 mb-3">
              Order Status
            </h3>
            <div className={`p-4 rounded-md ${statusDisplay.bgClass}`}>
              <div className="flex items-center gap-3">
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center ${statusDisplay.iconBgClass}`}
                >
                  {statusDisplay.icon}
                </div>
                <div>
                  <p className={`font-medium ${statusDisplay.textClass}`}>
                    {statusDisplay.text}
                  </p>
                  <p className="text-xs text-gray-500">
                    Last updated:{" "}
                    {format(new Date(order.updated_at), "MMM d, yyyy, h:mm a")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {order.status !== OrderStatus.CANCELLED ? (
            <div className="mb-6">
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                <div
                  className={`h-2.5 ${
                    order.status === OrderStatus.DELIVERED
                      ? "bg-green-500"
                      : order.status === OrderStatus.COMPLETED
                      ? "bg-emerald-500"
                      : "bg-emerald-400"
                  } transition-all duration-500 ease-in-out`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-[10px] sm:text-xs">
                <p className="text-emerald-700 font-medium">Order Placed</p>
                <p className="text-emerald-700 font-medium">Accepted</p>
                <p className="text-emerald-700 font-medium">Preparing</p>
                <p className="text-emerald-700 font-medium">Completed</p>
                <p className="text-emerald-700 font-medium">Delivered</p>
              </div>
            </div>
          ) : null}

          {order.description && (
            <div className="mb-6 p-3 sm:p-4 bg-emerald-50 border border-emerald-100 rounded-lg">
              <h3 className="font-medium text-sm text-emerald-700 mb-1">
                Cook Update
              </h3>
              <p className="italic text-sm text-emerald-800 break-words">
                "{order.description}"
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-2 pt-3 px-3 sm:px-4">
                <CardTitle className="text-sm font-medium text-emerald-700">
                  Order Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 px-3 sm:px-4 pb-3">
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <dt className="text-gray-600 font-medium">Order Date:</dt>
                  <dd className="text-gray-800 text-right sm:text-left break-words">
                    {format(new Date(order.created_at), "PP")}
                    <span className="block text-xs text-gray-500">
                      {format(new Date(order.created_at), "p")}
                    </span>
                  </dd>
                  <dt className="text-gray-600 font-medium">Meal Type:</dt>
                  <dd className="text-gray-800 text-right sm:text-left capitalize">
                    {order.foodType.toLowerCase()}
                  </dd>
                  <dt className="text-gray-600 font-medium">Last Updated:</dt>
                  <dd className="text-gray-800 text-right sm:text-left break-words">
                    {format(new Date(order.updated_at), "PP")}
                    <span className="block text-xs text-gray-500">
                      {format(new Date(order.updated_at), "p")}
                    </span>
                  </dd>{" "}
                  {order.deliverAt && (
                    <>
                      <dt className="text-gray-600 font-medium">Dine In</dt>
                      <dd className="text-gray-800 text-right sm:text-left break-words">
                        <Badge className="capitalize">
                          {order.deliverAt?.toLowerCase()}
                        </Badge>
                      </dd>
                    </>
                  )}
                </dl>
              </CardContent>
            </Card>
          </div>

          <div className="pt-2">
            <h3 className="text-base sm:text-lg font-medium text-emerald-800 mb-3 sm:mb-4">
              Order Items
            </h3>
            <Separator className="mb-4 sm:mb-6 bg-gray-200" />

            {Object.entries(order.orderDetails).map(
              ([category, details]) =>
                details.items.length > 0 && (
                  <div key={category} className="mb-4 sm:mb-6 last:mb-0">
                    <h4 className="font-medium text-emerald-700 mb-2 sm:mb-3 pb-2 border-b border-gray-200 flex flex-wrap items-center gap-2">
                      <span>{category}</span>
                      <Badge
                        variant="outline"
                        className="bg-emerald-50 text-emerald-700 border-emerald-200"
                      >
                        {details.items.length}{" "}
                        {details.items.length === 1 ? "item" : "items"}
                      </Badge>
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {details.items.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                        >
                          <span className="font-medium text-gray-800 break-words pr-2">
                            {item.menu}
                          </span>
                          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none flex-shrink-0">
                            x{item.count}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )
            )}
          </div>

          <div className="mt-6 sm:mt-8 flex justify-center sm:justify-end">
            <Button
              onClick={() => refetch()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto"
              disabled={isFetching}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
              {isFetching ? "Refreshing..." : "Refresh Order Status"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

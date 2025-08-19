"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingButton } from "@/components/ui/loading-button";
import client from "@/lib/client";
import {
  getProgressColor,
  getStatusColor,
  getStatusIcon,
  getStatusProgress,
} from "@/lib/status-progress";
import type { Order } from "@anujs.dev/inventory-types-utils";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCcw,
  Store,
  Truck,
  User,
  XCircle,
  ChefHat,
  MapPinCheckIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminOrderDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [progressWidth, setProgressWidth] = useState(0);

  const {
    data: order,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Order>({
    queryKey: ["orders", id],
    queryFn: async () => {
      const { data } = await client.get(`order/${id}`);
      return data;
    },
    refetchInterval: 3e5,
  });

  useEffect(() => {
    if (order) {
      const progress = getStatusProgress(order.status);
      console.log(
        "Progress calculated:",
        progress,
        "for status:",
        order.status
      );
      setProgressWidth(progress);
    }
  }, [order]);

  if (isLoading)
    return (
      <div className="p-6 flex justify-center items-center h-[calc(100vh-100px)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-800">Loading order details...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">
          <p className="font-medium">Error loading order details</p>
          <p className="text-sm mt-1">
            Please try refreshing the page or contact support if the problem
            persists.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
        </div>
      </div>
    );

  if (!order)
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="bg-amber-50 border border-amber-200 rounded-md p-4 text-amber-700">
          <p className="font-medium">Order not found</p>
          <p className="text-sm mt-1">
            The requested order could not be found.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
        </div>
      </div>
    );

  const statusColor = getStatusColor(order.status);
  const progressColor = getProgressColor(order.status);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <Link
          href="/d/admin/orders/current"
          className="text-emerald-700 hover:text-emerald-800 flex items-center text-sm font-medium"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
        </Link>
      </div>

      <Card className="shadow-sm border-gray-200">
        <CardHeader className="bg-emerald-50 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl font-bold text-emerald-800">
                Order Details
              </CardTitle>
              <p className="text-sm text-gray-500 mt-1">
                ID: {order.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
            <Badge
              className={`px-3 py-1 text-sm font-medium capitalize ${getStatusColor(
                order.status
              )}`}
            >
              {order.status.toLowerCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {order.status !== "CANCELLED" && (
            <div className="mb-6">
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                <div
                  className={`h-2.5 transition-all duration-300 ${getProgressColor(
                    order.status
                  )} `}
                  style={{ width: `${getStatusProgress(order.status)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span
                  className={
                    order.status === "PENDING"
                      ? "font-medium text-amber-600"
                      : ""
                  }
                >
                  Order Placed
                </span>
                <span
                  className={
                    order.status === "ACCEPTED"
                      ? "font-medium text-emerald-600"
                      : ""
                  }
                >
                  Accepted
                </span>
                <span
                  className={
                    order.status === "PREPARING"
                      ? "font-medium text-orange-600"
                      : ""
                  }
                >
                  Preparing
                </span>
                <span
                  className={
                    order.status === "COMPLETED"
                      ? "font-medium text-blue-600"
                      : ""
                  }
                >
                  Completed
                </span>
                <span
                  className={
                    order.status === "DELIVERED"
                      ? "font-medium text-green-600"
                      : ""
                  }
                >
                  Delivered
                </span>
              </div>
            </div>
          )}

          {order.description && (
            <div className="mb-6 bg-gray-50 p-4 rounded-md border border-gray-100">
              <h3 className="font-medium text-sm text-emerald-700 mb-1">
                Cook Notes
              </h3>
              <p className="italic text-sm text-gray-700">
                "{order.description}"
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <h3 className="font-medium text-emerald-700">
                Order Information
              </h3>
              <div className="bg-gray-50 p-4 rounded-md border border-gray-100">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <dt className="text-gray-600 font-medium">Date:</dt>
                  <dd>{format(new Date(order.created_at), "PPpp")}</dd>

                  <dt className="text-gray-600 font-medium">Meal Type:</dt>
                  <dd className="capitalize">{order.foodType.toLowerCase()}</dd>

                  <dt className="text-gray-600 font-medium">Last Updated:</dt>
                  <dd>{format(new Date(order.updated_at), "PPpp")}</dd>

                  <dt className="text-gray-600 font-medium">User:</dt>
                  <dd className="flex items-center">
                    <User className="h-3.5 w-3.5 mr-1 text-gray-400" />
                    {order.user?.name ?? "N/A"}
                  </dd>

                  <dt className="text-gray-600 font-medium">Kitchen:</dt>
                  <dd className="flex items-center">
                    <Store className="h-3.5 w-3.5 mr-1 text-gray-400" />
                    {order.kitchen?.name ?? "N/A"}
                  </dd>

                  {order.deliverAt && (
                    <>
                      <dt className="text-gray-600 font-medium">Dine In:</dt>
                      <dd className="flex items-center">
                        <MapPinCheckIcon className="h-3.5 w-3.5 mr-1 text-green-400" />
                        {order.deliverAt}
                      </dd>
                    </>
                  )}
                </dl>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-emerald-700">Order Status</h3>
              <div className="bg-gray-50 p-4 rounded-md border border-gray-100">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-12 w-12 rounded-full flex items-center justify-center ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusIcon(order.status)}
                  </div>
                  <div>
                    <span className={`text-sm font-medium block`}>
                      {order.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      Last updated: {format(new Date(order.updated_at), "PPp")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium text-emerald-700 mb-4">
              Order Items
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(order.orderDetails).map(
                ([category, details]) =>
                  details.items.length > 0 && (
                    <div
                      key={category}
                      className="bg-gray-50 p-4 rounded-md border border-gray-100"
                    >
                      <h4 className="text-sm font-semibold text-emerald-700 mb-3">
                        {category}
                      </h4>
                      <ul className="space-y-2">
                        {details.items.map((item, index) => (
                          <li
                            key={index}
                            className="flex justify-between items-center p-2 bg-white rounded-md border border-gray-100"
                          >
                            <span className="text-sm">{item.menu}</span>
                            <span className="text-sm font-medium text-amber-600">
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

          <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
            <LoadingButton
              variant="outline"
              onClick={() => refetch()}
              loading={isRefetching}
              className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <RefreshCcw className="mr-2 h-4 w-4" /> Refresh Order Status
            </LoadingButton>
          </div>
        </CardContent>
      </Card>

      {order.ingredientUsageLogs && order.ingredientUsageLogs.length > 0 && (
        <Card className="shadow-sm mt-6 border-gray-200">
          <CardHeader className="bg-emerald-50 border-b border-gray-200">
            <CardTitle className="text-lg font-semibold text-emerald-800">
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

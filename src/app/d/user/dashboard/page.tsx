"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import client from "@/lib/client";
import { Order } from "@anujs.dev/inventory-types-utils";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";

export default function UserDashboard() {
  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data } = await client.get("/order/mine");
      return data;
    },
  });

  const totalOrders = orders?.length ?? 0;
  const completedOrders =
    orders?.filter((o) => o.status === "COMPLETED").length ?? 0;
  const pendingOrders =
    orders?.filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED")
      .length ?? 0;

  const latestOrders = orders?.slice(0, 3) ?? [];

  if (isLoading) {
    return (
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <Skeleton className="h-8 w-[250px] mb-2" />
          <Skeleton className="h-4 w-[300px]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="border-gray-200 shadow-sm">
              <CardContent className="p-4">
                <Skeleton className="h-4 w-[100px] mb-2" />
                <Skeleton className="h-8 w-[60px]" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <Skeleton className="h-6 w-[150px]" />
          </CardHeader>
          <CardContent>
            {[1, 2, 3].map((i) => (
              <div key={i} className="mb-3">
                <Skeleton className="h-20 w-full rounded-md" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-emerald-800">
          👋 Welcome back!
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Here&apos;s what&apos;s happening with your orders.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-emerald-800">
                  {totalOrders}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <LayoutDashboard className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Completed</p>
                <p className="text-2xl font-bold text-emerald-700">
                  {completedOrders}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Active</p>
                <p className="text-2xl font-bold text-amber-600">
                  {pendingOrders}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold text-emerald-800">
              Recent Orders
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              asChild
              className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Link href="/d/user/dashboard/orders/current">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-4">
          {latestOrders.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-md border border-gray-200">
              <p className="text-gray-500">You have no orders yet.</p>
              <Button
                className="mt-4 bg-emerald-600 hover:bg-emerald-700"
                asChild
              >
                <Link href="/d/user/dashboard/orders/new">
                  Place Your First Order
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {latestOrders.map((order) => (
                <li
                  key={order.id}
                  className="border border-gray-200 rounded-md p-4 hover:border-emerald-200 hover:shadow-sm transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-emerald-800">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDistanceToNow(new Date(order.created_at))} ago —{" "}
                        <span className="capitalize">
                          {order.foodType.toLowerCase()}
                        </span>
                      </p>
                    </div>
                    <Badge
                      className={
                        order.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : order.status === "PENDING"
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : order.status === "CANCELLED"
                          ? "bg-red-100 text-red-800 border-red-200"
                          : "bg-blue-100 text-blue-800 border-blue-200"
                      }
                    >
                      {order.status.charAt(0) +
                        order.status.slice(1).toLowerCase()}
                    </Badge>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="text-xs border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <Link
                        href={`/d/user/dashboard/orders/status/${order.id}`}
                      >
                        View Details
                      </Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

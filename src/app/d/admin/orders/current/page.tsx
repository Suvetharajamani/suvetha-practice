"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import client from "@/lib/client";
import {
  getProgressColor,
  getStatusColor,
  getStatusIcon,
  getStatusProgress,
} from "@/lib/status-progress";
import { OrderStatus, Order } from "@anujs.dev/inventory-types-utils";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CookingPot,
  MapPin,
  MapPinCheck,
  Package,
  Search,
  Store,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function AdminOrdersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [foodTypeFilter, setFoodTypeFilter] = useState<string>("all");

  const {
    data: orders,
    isLoading,
    error,
  } = useQuery<Order[]>({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data } = await client.get("order");
      return data;
    },
  });

  const filteredOrders = orders?.filter((order) => {
    const matchesSearch =
      searchTerm === "" ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.user?.name &&
        order.user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.kitchen?.name &&
        order.kitchen.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    const matchesFoodType =
      foodTypeFilter === "all" || order.foodType === foodTypeFilter;

    return matchesSearch && matchesStatus && matchesFoodType;
  });

  const foodTypes = orders
    ? [...new Set(orders.map((order) => order.foodType))]
    : [];

  const orderCounts =
    orders?.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

  if (isLoading)
    return (
      <div className="p-6 flex justify-center items-center h-[calc(100vh-100px)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-emerald-800">Loading orders...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700">
          <p className="font-medium">Error loading orders</p>
          <p className="text-sm mt-1">
            Please try refreshing the page or contact support if the problem
            persists.
          </p>
        </div>
      </div>
    );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Order Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and manage all customer orders
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-6">
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Orders</p>
                <p className="text-2xl font-bold text-emerald-800">
                  {orders?.length || 0}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600">Pending</p>
                <p className="text-2xl font-bold text-amber-800">
                  {orderCounts["PENDING"] || 0}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Accepted</p>
                <p className="text-2xl font-bold text-blue-800">
                  {orderCounts["ACCEPTED"] || 0}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Preparing</p>
                <p className="text-2xl font-bold text-orange-800">
                  {orderCounts["PREPARING"] || 0}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                <CookingPot className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-600">Completed</p>
                <p className="text-2xl font-bold text-emerald-800">
                  {orderCounts["COMPLETED"] || 0}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Truck className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm mb-6">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <CardTitle className="text-lg font-semibold text-emerald-800">
            Filter Orders
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by order ID, customer or kitchen..."
                className="pl-9 border-gray-200 focus:ring-emerald-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex gap-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] border-gray-200 focus:ring-emerald-500">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="ACCEPTED">Accepted</SelectItem>
                  <SelectItem value="PREPARING">Preparing</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                </SelectContent>
              </Select>

              <Select value={foodTypeFilter} onValueChange={setFoodTypeFilter}>
                <SelectTrigger className="w-[180px] border-gray-200 focus:ring-emerald-500">
                  <SelectValue placeholder="Filter by food type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Food Types</SelectItem>
                  {foodTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {filteredOrders && filteredOrders.length > 0 ? (
          filteredOrders.map((order) => {
            const progress = getStatusProgress(order.status);
            const statusColor = getStatusColor(order.status);
            const progressColor = getProgressColor(order.status);
            const statusIcon = getStatusIcon(order.status);

            return (
              <Link
                href={`/d/admin/orders/current/status/${order.id}`}
                key={order.id}
                className="block"
              >
                <Card className="shadow-sm hover:shadow-md transition-shadow border-gray-200">
                  <CardContent className="p-0">
                    <div className="p-4 border-b border-gray-100">
                      <div className="flex flex-col gap-3 md:flex-row md:gap-0 justify-between items-start">
                        <div className="flex  items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center mt-1">
                            <Package className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <h2 className="font-semibold text-lg text-emerald-800">
                              Order #{order.id.slice(0, 8).toUpperCase()}
                            </h2>
                            <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                              <div className="flex items-center">
                                <Calendar className="h-3.5 w-3.5 mr-1" />
                                {format(
                                  new Date(order.created_at),
                                  "dd MMM yyyy"
                                )}
                              </div>
                              <div className="flex items-center">
                                <Clock className="h-3.5 w-3.5 mr-1" />
                                {format(new Date(order.created_at), "hh:mm a")}
                              </div>
                              <Badge>{order.foodType}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={statusColor}>
                            <span className="flex items-center gap-1">
                              {statusIcon}
                              {order.status.charAt(0) +
                                order.status.slice(1).toLowerCase()}
                            </span>
                          </Badge>
                          <ChevronRight className="h-5 w-5 text-gray-400" />
                        </div>
                      </div>

                      {order.description && (
                        <div className="mt-3 bg-gray-50 p-3 rounded-md">
                          <p className="text-sm text-gray-600 italic">
                            <span className="font-medium">Cook note:</span> "
                            {order.description}"
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="p-4 border-b border-gray-100">
                      <h3 className="font-medium text-emerald-700 mb-3">
                        Order Items
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(order.orderDetails).map(
                          ([category, details]) =>
                            details.items.length > 0 && (
                              <div
                                key={category}
                                className="bg-gray-50 p-3 rounded-md"
                              >
                                <h4 className="text-sm font-semibold text-emerald-700 mb-2">
                                  {category}
                                </h4>
                                <ul className="space-y-1">
                                  {details.items.map((item, index) => (
                                    <li
                                      key={index}
                                      className="text-sm text-gray-700 flex justify-between"
                                    >
                                      <span>{item.menu}</span>
                                      <span className="font-medium text-amber-600">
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

                    <div className="p-4">
                      {order.status !== "CANCELLED" && (
                        <div className="mb-4">
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-2 transition-all ${progressColor}`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Order Placed</span>
                            <span>Preparing</span>
                            <span>Completed</span>
                          </div>
                        </div>
                      )}

                      <div className="grid md:grid-cols-3 items-center text-sm text-gray-600">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-1.5 text-gray-400" />
                          <span className="font-medium mr-1">
                            Customer:
                          </span>{" "}
                          <Badge variant={"warning"}>
                            {order.user?.name ?? "N/A"}
                          </Badge>
                        </div>
                        {order.deliverAt && (
                          <div className="flex items-center">
                            <MapPinCheck className="h-4 w-4 mr-1.5 text-green-400" />
                            <span className="font-medium mr-1">Dine In:</span>{" "}
                            {order.deliverAt ?? "N/A"}
                          </div>
                        )}
                        <div className="flex items-center">
                          <Store className="h-4 w-4 mr-1.5 text-gray-400" />
                          <span className="font-medium mr-1">
                            Kitchen:
                          </span>{" "}
                          {order.kitchen?.name ?? "N/A"}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        ) : (
          <Card className="shadow-sm">
            <CardContent className="p-8 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Package className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                No orders found
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                {searchTerm ||
                statusFilter !== "all" ||
                foodTypeFilter !== "all"
                  ? "Try adjusting your filters to see more results"
                  : "There are no orders in the system yet"}
              </p>
              {(searchTerm ||
                statusFilter !== "all" ||
                foodTypeFilter !== "all") && (
                <Button
                  variant="outline"
                  className="mt-4 border-gray-200"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setFoodTypeFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WelcomeMessage } from "@/components/welcome-message";
import client from "@/lib/client";
import { KitchenInventory, Order } from "@anujs.dev/inventory-types-utils";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  BarChartIcon as ChartBar,
  ClipboardList,
  Package,
  ShoppingCart,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function KitchenDashboard() {
  const { data: inventory = [], isLoading: loadingInventory } = useQuery<
    KitchenInventory[]
  >({
    queryKey: ["kitchen-inventory"],
    queryFn: async () => {
      const { data } = await client.get("/kitchen-inventory/me");
      return data;
    },
  });

  const { data: orders = [], isLoading: loadingOrders } = useQuery<Order[]>({
    queryKey: ["accepted-orders"],
    queryFn: async () => {
      const { data } = await client.get("/order/accepted");
      return data;
    },
  });

  const totalItems = inventory.length;
  const totalStock = inventory.reduce(
    (sum, item) => sum + Number(item.stock),
    0
  );
  const lowStock = inventory.filter((item) => Number(item.stock) < 2);
  const chartData = inventory.map((item) => ({
    name: item.inventory.name,
    quantity: Number(item.stock),
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-emerald-800">
              🍽️ Kitchen Dashboard
            </h1>
            <WelcomeMessage />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
            <CardTitle className="text-emerald-800 flex items-center">
              <Package className="h-5 w-5 mr-2 text-emerald-600" />
              Total Items
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-2xl font-bold text-emerald-700">{totalItems}</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
            <CardTitle className="text-emerald-800 flex items-center">
              <ShoppingCart className="h-5 w-5 mr-2 text-emerald-600" />
              Total Stock
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-2xl font-bold text-emerald-700">
              {totalStock.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500">across all units</p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
            <CardTitle className="text-emerald-800 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-amber-600" />
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-2xl font-bold text-red-600">{lowStock.length}</p>
            <p className="text-xs text-gray-500">items below threshold</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <CardTitle className="text-emerald-800 flex items-center">
            <ChartBar className="h-5 w-5 mr-2 text-emerald-600" />
            Inventory Quantity Chart
          </CardTitle>
        </CardHeader>
        <CardContent className="h-96 pt-6">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantity" fill="#059669" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 text-sm">
                No inventory data available.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <CardTitle className="text-emerald-800 flex items-center">
            <ClipboardList className="h-5 w-5 mr-2 text-emerald-600" />
            Accepted Orders
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-md border border-gray-200">
              <p className="text-gray-500">No accepted orders currently.</p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="border border-gray-200 rounded-md p-4 space-y-2 hover:bg-emerald-50 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <p className="font-medium text-emerald-800">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                    {formatDistanceToNow(new Date(order.updated_at))} ago
                  </span>
                </div>
                <p className="text-sm text-gray-500 capitalize">
                  {order.foodType.toLowerCase()} • {order.status.toLowerCase()}
                </p>
                {order.description && (
                  <div className="bg-amber-50 p-2 rounded-md border border-amber-100 mt-2">
                    <p className="text-xs italic text-amber-700">
                      <span className="font-medium">Note:</span>{" "}
                      {order.description}
                    </p>
                  </div>
                )}
                <div className="mt-3 pt-2 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500 mb-1">
                    Order Items:
                  </p>
                  <ul className="text-sm space-y-1">
                    {Object.entries(order.orderDetails).flatMap(
                      ([group, details]) =>
                        details.items.map((item, index) => (
                          <li
                            key={`${group}-${index}`}
                            className="flex justify-between"
                          >
                            <span>{item.menu}</span>
                            <span className="font-medium text-emerald-600">
                              x{item.count}
                            </span>
                          </li>
                        ))
                    )}
                  </ul>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

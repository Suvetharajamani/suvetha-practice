"use client";
import { DataTable } from "@/components/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import client from "@/lib/client";
import { Order } from "@anujs.dev/inventory-types-utils";
import { useQueries, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { columns as transferColumns } from "./columns";
export default function AdminPage() {
  const [chartType, setChartType] = useState<"bar" | "line">("bar");
  const orderStatsQuery = useQuery({
    queryKey: ["admin", "order-stats"],
    queryFn: async () => {
      const { data } = await client.get("/order/all-stats");
      return data;
    },
  });

  const orderStatsChartData = useMemo(() => {
    if (!orderStatsQuery.data) return [];

    return Object.entries(orderStatsQuery.data).map(([status, count]) => ({
      status,
      count,
    }));
  }, [orderStatsQuery.data]);

  const [transfersQuery, logsQuery] = useQueries({
    queries: [
      {
        queryKey: ["all", "transfers"],
        queryFn: async () => {
          const { data } = await client.get("kitchen-inventory/transfers/all");
          return data;
        },
      },
      {
        queryKey: ["transfers", "logs"],
        queryFn: async () => {
          const { data } = await client.get("logs/inventory-transfers");
          return data;
        },
      },
    ],
  });

  const ordersQuery = useQuery<Order[]>({
    queryKey: ["admin", "all-orders"],
    queryFn: async () => {
      const { data } = await client.get("/order");
      return data;
    },
  });

  const inventoryQuery = useQuery({
    queryKey: ["kitchen-inventory", "all"],
    queryFn: async () => {
      const { data } = await client.get("/kitchen-inventory");
      return data;
    },
  });

  function refetch() {
    transfersQuery.refetch();
    logsQuery.refetch();
    ordersQuery.refetch();
    inventoryQuery.refetch();
  }

  const isLoading =
    transfersQuery.isLoading ||
    logsQuery.isLoading ||
    ordersQuery.isLoading ||
    inventoryQuery.isLoading;

  const combinedTransfers = useMemo(() => {
    if (!transfersQuery.data || !logsQuery.data) return [];

    const formattedTransfers = transfersQuery.data.map((entry: any) => ({
      timestamp: entry. created_at,
      source: "system",
      details: entry,
    }));

    const formattedLogs = logsQuery.data.map((entry: any) => ({
      timestamp: entry.timestamp,
      source: "log",
      details: entry,
    }));

    return [
      ...formattedTransfers,
      ...formattedLogs.filter(
        (x: any) => x.details.message !== "Kitchen inventory stock modified"
      ),
    ].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [transfersQuery.data, logsQuery.data]);

  const generalInventoryData = useMemo(() => {
    const grouped: Record<string, number> = {};
    inventoryQuery.data?.forEach((entry: any) => {
      const name = entry.inventory.name;
      grouped[name] = (grouped[name] || 0) + Number(entry.stock);
    });

    return Object.entries(grouped).map(([name, quantity]) => ({
      name,
      quantity: Number(quantity.toFixed(2)),
    }));
  }, [inventoryQuery.data]);

  const inventoryByKitchen = useMemo(() => {
    const kitchens: Record<string, Record<string, number>> = {};

    inventoryQuery.data?.forEach((entry: any) => {
      const kitchenName = entry.kitchen.name;
      const inventoryName = entry.inventory.name;
      if (!kitchens[kitchenName]) kitchens[kitchenName] = {};
      kitchens[kitchenName][inventoryName] =
        (kitchens[kitchenName][inventoryName] || 0) + Number(entry.stock);
    });

    const allInventoryItems = Array.from(
      new Set(inventoryQuery.data?.map((e: any) => e.inventory.name))
    );

    return allInventoryItems.map((itemName) => {
      const obj: any = { name: itemName };
      Object.entries(kitchens).forEach(([kitchen, items]) => {
        // @ts-ignore
        obj[kitchen] = Number((items[itemName] || 0).toFixed(2));
      });
      return obj;
    });
  }, [inventoryQuery.data]);

  if (isLoading) return <div className="p-6">Loading dashboard...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-10">
      <div>
        <h1 className="text-2xl font-bold mb-1 text-emerald-800">
          📊 Admin Dashboard
        </h1>
        <p className="text-muted-foreground text-sm">
          View transfers, inventory and orders in one place.
        </p>
      </div>

      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold text-emerald-700">
          📈 Inventory Charts
        </h2>
        <ToggleGroup
          type="single"
          value={chartType}
          onValueChange={(val) => val && setChartType(val as "bar" | "line")}
          className="gap-2"
        >
          <ToggleGroupItem
            value="line"
            className="data-[state=on]:bg-[#031274] data-[state=on]:text-white"
          >
            Line
          </ToggleGroupItem>
          <ToggleGroupItem
            value="bar"
            className="data-[state=on]:bg-[#031274] data-[state=on]:text-white"
          >
            Bar
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-100 p-4 rounded-md shadow-sm">
          <h3 className="font-semibold mb-3 text-sm text-amber-700">
            📦 Total Inventory
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            {chartType === "line" ? (
              <LineChart data={generalInventoryData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="quantity"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            ) : (
              <BarChart data={generalInventoryData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantity" fill="#059669" />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-gray-100 p-4 rounded-md shadow-sm">
          <h3 className="font-semibold mb-3 text-sm text-amber-700">
            🏪 Inventory by Kitchen
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            {chartType === "line" ? (
              <LineChart data={inventoryByKitchen}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                {Object.keys(inventoryByKitchen[0] ?? {})
                  .filter((key) => key !== "name")
                  .map((kitchen, index) => (
                    <Line
                      key={kitchen}
                      type="monotone"
                      dataKey={kitchen}
                      strokeWidth={2}
                      stroke={
                        ["#059669", "#0d9488", "#0891b2", "#0284c7", "#d97706"][
                          index % 5
                        ]
                      }
                      dot={{ r: 2 }}
                    />
                  ))}
              </LineChart>
            ) : (
              <BarChart data={inventoryByKitchen}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                {Object.keys(inventoryByKitchen[0] ?? {})
                  .filter((key) => key !== "name")
                  .map((kitchen, index) => (
                    <Bar
                      key={kitchen}
                      dataKey={kitchen}
                      fill={
                        ["#059669", "#0d9488", "#0891b2", "#0284c7", "#d97706"][
                          index % 5
                        ]
                      }
                    />
                  ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-emerald-700">
          Kitchen Inventory Transfers
        </h2>
        <div className="bg-white border border-gray-100 rounded-md shadow-sm overflow-hidden">
          <DataTable
            // @ts-ignore
            columns={transferColumns}
            data={combinedTransfers}
            // @ts-ignore
            refetch={refetch}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-emerald-700 pt-2">
          All Orders
        </h2>

        {orderStatsQuery.data && (
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {Object.entries(orderStatsQuery.data).map(([status, count]) => {
              const statusColors: Record<string, string> = {
                PENDING: "text-amber-600",
                ACCEPTED: "text-blue-600",
                PREPARING: "text-indigo-600",
                COMPLETED: "text-emerald-600",
                CANCELLED: "text-red-600",
                DELIVERED: "text-emerald-700",
              };

              const bgColors: Record<string, string> = {
                PENDING: "bg-amber-50 border-amber-200",
                ACCEPTED: "bg-blue-50 border-blue-200",
                PREPARING: "bg-indigo-50 border-indigo-200",
                COMPLETED: "bg-emerald-50 border-emerald-200",
                CANCELLED: "bg-red-50 border-red-200",
                DELIVERED: "bg-emerald-50 border-emerald-200",
              };

              const label = status.charAt(0) + status.slice(1).toLowerCase();

              return (
                <Card
                  key={status}
                  className={`shadow-sm border ${bgColors[status]}`}
                >
                  <CardHeader className="pb-2">
                    <CardTitle
                      className={`text-sm font-medium ${statusColors[status]}`}
                    >
                      {label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{count as string}</div>
                    <p className="text-xs text-muted-foreground">orders</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        <div className="grid gap-3">
          {ordersQuery.data?.map((order) => (
            <div
              key={order.id}
              className="border border-gray-100 rounded-lg p-4 bg-white shadow-sm hover:border-emerald-200 transition-colors"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-emerald-800">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Placed by: {order.user.name} |{" "}
                    {order.foodType.toLowerCase()}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    order.status === "COMPLETED"
                      ? "bg-emerald-100 text-emerald-700"
                      : order.status === "CANCELLED"
                      ? "bg-red-100 text-red-700"
                      : order.status === "PENDING"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>
              {order.kitchen && (
                <p className="text-xs text-muted-foreground mt-1">
                  Kitchen: {order.kitchen.name}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Last updated: {format(new Date(order.updated_at), "PPpp")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

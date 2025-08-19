"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import client from "@/lib/client";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  HomeIcon,
  Clock,
  Calendar,
  CalendarDays,
} from "lucide-react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ProductData {
  inward_quantity: number;
  inward_amount: number;
  outward_quantity: number;
  outward_cost: number;
  method: string;
  inward?: Array<{
    rate: number;
    quantity: number;
    amount: number;
    timestamp: number;
  }>;
  avg_rate?: number;
}

interface SystemData {
  today: {
    ALL_PRODUCTS: ProductData;
  };
  last3Days: {
    [key: string]: ProductData;
    ALL_PRODUCTS: ProductData;
  };
  total: {
    [key: string]: ProductData;
    ALL_PRODUCTS: ProductData;
  };
}

interface KitchenSummaryData {
  inward: {
    quantity: number;
    value: number;
  };
  outward: {
    quantity: number;
    value: number;
  };
}

interface KitchenData {
  summary: {
    today?: KitchenSummaryData;
    last3Days: KitchenSummaryData;
    total: KitchenSummaryData;
  };
  currentStock: {
    totalQuantity: number;
    totalValue: number;
  };
}

interface ConsolidatedReportData {
  system: SystemData;
  kitchens: {
    [kitchenId: string]: KitchenData;
  };
}

export default function InwardOutwardReportPage() {
  const { data, isLoading, error } = useQuery<ConsolidatedReportData>({
    queryKey: ["reports", "inward-outward-consolidated"],
    queryFn: async () => {
      const { data } = await client.get("/reports/inward-outward");
      return data;
    },
  });

  const dailyData = useMemo(() => {
    if (!data) return [];

    return [
      {
        date: "Today",
        inward: data.system.today.ALL_PRODUCTS.inward_amount,
        outward: data.system.today.ALL_PRODUCTS.outward_cost,
        inwardQty: data.system.today.ALL_PRODUCTS.inward_quantity,
        outwardQty: data.system.today.ALL_PRODUCTS.outward_quantity,
        net:
          data.system.today.ALL_PRODUCTS.inward_amount -
          data.system.today.ALL_PRODUCTS.outward_cost,
      },
      {
        date: "Last 3 Days",
        inward: data.system.last3Days.ALL_PRODUCTS.inward_amount,
        outward: data.system.last3Days.ALL_PRODUCTS.outward_cost,
        inwardQty: data.system.last3Days.ALL_PRODUCTS.inward_quantity,
        outwardQty: data.system.last3Days.ALL_PRODUCTS.outward_quantity,
        net:
          data.system.last3Days.ALL_PRODUCTS.inward_amount -
          data.system.last3Days.ALL_PRODUCTS.outward_cost,
      },
      {
        date: "Total",
        inward: data.system.total.ALL_PRODUCTS.inward_amount,
        outward: data.system.total.ALL_PRODUCTS.outward_cost,
        inwardQty: data.system.total.ALL_PRODUCTS.inward_quantity,
        outwardQty: data.system.total.ALL_PRODUCTS.outward_quantity,
        net:
          data.system.total.ALL_PRODUCTS.inward_amount -
          data.system.total.ALL_PRODUCTS.outward_cost,
      },
    ];
  }, [data]);

  const pieData = useMemo(() => {
    if (!data) return [];

    return [
      {
        name: "Inward",
        value: data.system.total.ALL_PRODUCTS.inward_amount,
        color: "#10b981",
      },
      {
        name: "Outward",
        value: data.system.total.ALL_PRODUCTS.outward_cost,
        color: "#f97316",
      },
    ];
  }, [data]);

  const pieDataQuantity = useMemo(() => {
    if (!data) return [];

    return [
      {
        name: "Inward Qty",
        value: data.system.total.ALL_PRODUCTS.inward_quantity,
        color: "#10b981",
      },
      {
        name: "Outward Qty",
        value: data.system.total.ALL_PRODUCTS.outward_quantity,
        color: "#f97316",
      },
    ];
  }, [data]);

  const monthlyComparisonData = useMemo(() => {
    if (!data) return [];

    // Using last3Days data for the comparison
    return [
      {
        name: "Inward",
        value: data.system.last3Days.ALL_PRODUCTS.inward_amount,
      },
      {
        name: "Outward",
        value: data.system.last3Days.ALL_PRODUCTS.outward_cost,
      },
    ];
  }, [data]);

  const monthlyComparisonQtyData = useMemo(() => {
    if (!data) return [];

    return [
      {
        name: "Inward Qty",
        value: data.system.last3Days.ALL_PRODUCTS.inward_quantity,
      },
      {
        name: "Outward Qty",
        value: data.system.last3Days.ALL_PRODUCTS.outward_quantity,
      },
    ];
  }, [data]);

  // New data for area chart
  const dailyAreaData = useMemo(() => {
    if (!data) return [];

    return [
      {
        date: "Today",
        inward: data.system.today.ALL_PRODUCTS.inward_amount,
        outward: data.system.today.ALL_PRODUCTS.outward_cost,
      },
      {
        date: "Last 3 Days",
        inward: data.system.last3Days.ALL_PRODUCTS.inward_amount,
        outward: data.system.last3Days.ALL_PRODUCTS.outward_cost,
      },
      {
        date: "Total",
        inward: data.system.total.ALL_PRODUCTS.inward_amount,
        outward: data.system.total.ALL_PRODUCTS.outward_cost,
      },
    ];
  }, [data]);

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700 mx-auto mb-4"></div>
          <p className="text-emerald-800">Loading report data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <h2 className="text-lg font-semibold mb-2">Error Loading Report</h2>
          <p>
            There was a problem loading the report data. Please try again later.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-700">
          <h2 className="text-lg font-semibold mb-2">No Data Available</h2>
          <p>There is no report data available at this time.</p>
        </div>
      </div>
    );
  }

  const netTotal =
    data.system.total.ALL_PRODUCTS.inward_amount -
    data.system.total.ALL_PRODUCTS.outward_cost;
  const netLast3Days =
    data.system.last3Days.ALL_PRODUCTS.inward_amount -
    data.system.last3Days.ALL_PRODUCTS.outward_cost;

  // Filter out the "undefined" kitchen if it exists
  const validKitchens = Object.entries(data.kitchens).filter(
    ([kitchenId]) => kitchenId !== "undefined"
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-lg border p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#272f6f] mb-2">
          Inventory Flow Report
        </h1>
        <p className="text-gray-500">
          Summary of inward and outward inventory transactions
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-emerald-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700 flex items-center">
              <ArrowDownIcon className="mr-2 h-4 w-4" />
              Total Inward
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{data.system.total.ALL_PRODUCTS.inward_amount.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.system.total.ALL_PRODUCTS.inward_quantity.toFixed(2)} units
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-amber-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-700 flex items-center">
              <ArrowUpIcon className="mr-2 h-4 w-4" />
              Total Outward
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{data.system.total.ALL_PRODUCTS.outward_cost.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.system.total.ALL_PRODUCTS.outward_quantity.toFixed(2)} units
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-blue-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center">
              {netTotal >= 0 ? (
                <TrendingUpIcon className="mr-2 h-4 w-4" />
              ) : (
                <TrendingDownIcon className="mr-2 h-4 w-4" />
              )}
              Net Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                netTotal >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              ₹{netTotal.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              All time (Inward - Outward)
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-purple-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 flex items-center">
              <CalendarIcon className="mr-2 h-4 w-4" />
              Last 3 Days Net
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                netLast3Days >= 0 ? "text-emerald-600" : "text-red-600"
              }`}
            >
              ₹{netLast3Days.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Last 3 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Kitchen Breakdown */}
      {data.kitchens && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-2">
              Kitchen Inventory Flow
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Breakdown of inventory movement by kitchen location
            </p>

            {/* Kitchen Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {validKitchens.map(([kitchenId, kitchen]) => {
                const totalStockValue = kitchen.currentStock.totalValue;
                const totalStockQuantity = kitchen.currentStock.totalQuantity;

                // Get today's data if available
                const todayInwardQuantity =
                  kitchen.summary.today?.inward.quantity || 0;
                const todayInwardValue =
                  kitchen.summary.today?.inward.value || 0;
                const todayOutwardQuantity =
                  kitchen.summary.today?.outward.quantity || 0;
                const todayOutwardValue =
                  kitchen.summary.today?.outward.value || 0;

                // Total data
                const totalInwardQuantity =
                  kitchen.summary.total.inward.quantity;
                const totalInwardValue = kitchen.summary.total.inward.value;
                const totalOutwardQuantity =
                  kitchen.summary.total.outward.quantity;
                const totalOutwardValue = kitchen.summary.total.outward.value;

                return (
                  <Card key={kitchenId} className="shadow-sm border-gray-200">
                    <CardHeader className="pb-2 bg-gray-50 border-b">
                      <CardTitle className="text-base font-medium text-[#272f6f] flex items-center">
                        <HomeIcon className="mr-2 h-4 w-4" />
                        {kitchenId}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                      {/* Current Stock Summary */}
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <h3 className="text-xs font-medium text-blue-700 mb-1">
                          Current Stock
                        </h3>
                        <div className="flex justify-between">
                          <p className="text-sm font-medium">Total Value:</p>
                          <p className="text-sm font-bold text-blue-800">
                            ₹{totalStockValue.toFixed(2)}
                          </p>
                        </div>
                        <div className="flex justify-between">
                          <p className="text-sm font-medium">Total Quantity:</p>
                          <p className="text-sm font-bold text-blue-800">
                            {totalStockQuantity.toFixed(2)} units
                          </p>
                        </div>
                      </div>

                      {/* Today */}
                      <div className="mb-3 border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-3 py-2 border-b border-gray-200">
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 text-gray-700 mr-1" />
                            <h3 className="text-xs font-medium text-gray-700">
                              Today
                            </h3>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 divide-x">
                          {/* Inward */}
                          <div className="p-3">
                            <p className="text-xs font-medium text-emerald-700 mb-1">
                              Inward
                            </p>
                            <p className="text-sm font-bold text-emerald-800">
                              {todayInwardQuantity.toFixed(2)} units
                            </p>
                            <p className="text-xs text-emerald-600">
                              ₹{todayInwardValue.toFixed(2)}
                            </p>
                          </div>

                          {/* Outward */}
                          <div className="p-3">
                            <p className="text-xs font-medium text-amber-700 mb-1">
                              Outward
                            </p>
                            <p className="text-sm font-bold text-amber-800">
                              {todayOutwardQuantity.toFixed(2)} units
                            </p>
                            <p className="text-xs text-amber-600">
                              ₹{todayOutwardValue.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* <div className="mb-3 border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-3 py-2 border-b border-gray-200">
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 text-gray-700 mr-1" />
                            <h3 className="text-xs font-medium text-gray-700">
                              Last 3 Days
                            </h3>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 divide-x">
                          <div className="p-3">
                            <p className="text-xs font-medium text-emerald-700 mb-1">
                              Inward
                            </p>
                            <p className="text-sm font-bold text-emerald-800">
                              {last3DaysInwardQuantity.toFixed(2)} units
                            </p>
                            <p className="text-xs text-emerald-600">
                              ₹{last3DaysInwardValue.toFixed(2)}
                            </p>
                          </div>

                          <div className="p-3">
                            <p className="text-xs font-medium text-amber-700 mb-1">
                              Outward
                            </p>
                            <p className="text-sm font-bold text-amber-800">
                              {last3DaysOutwardQuantity.toFixed(2)} units
                            </p>
                            <p className="text-xs text-amber-600">
                              ₹{last3DaysOutwardValue.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div> */}

                      {/* Total */}
                      {/* <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-3 py-2 border-b border-gray-200">
                          <div className="flex items-center">
                            <CalendarDays className="h-3 w-3 text-gray-700 mr-1" />
                            <h3 className="text-xs font-medium text-gray-700">
                              Total
                            </h3>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 divide-x">
                          <div className="p-3">
                            <p className="text-xs font-medium text-emerald-700 mb-1">
                              Inward
                            </p>
                            <p className="text-sm font-bold text-emerald-800">
                              {totalInwardQuantity.toFixed(2)} units
                            </p>
                            <p className="text-xs text-emerald-600">
                              ₹{totalInwardValue.toFixed(2)}
                            </p>
                          </div>

                          <div className="p-3">
                            <p className="text-xs font-medium text-amber-700 mb-1">
                              Outward
                            </p>
                            <p className="text-sm font-bold text-amber-800">
                              {totalOutwardQuantity.toFixed(2)} units
                            </p>
                            <p className="text-xs text-amber-600">
                              ₹{totalOutwardValue.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div> */}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3 mb-4">
          <TabsTrigger value="daily">Daily Breakdown</TabsTrigger>
          <TabsTrigger value="monthly">Last 3 Days Summary</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4">
          {/* Area Chart for Daily Flow */}
          <div className="bg-white rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
              Inventory Flow (Value)
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyAreaData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                      border: "1px solid #e2e8f0",
                    }}
                    formatter={(value) => [`₹${value}`, ""]}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="inward"
                    name="Inward Value"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                  />
                  <Area
                    type="monotone"
                    dataKey="outward"
                    name="Outward Value"
                    stroke="#f97316"
                    fill="#f97316"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
              Inventory Flow (Quantity)
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dailyData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                      border: "1px solid #e2e8f0",
                    }}
                    formatter={(value) => [`${value} units`, ""]}
                  />
                  <Legend />
                  <Bar
                    dataKey="inwardQty"
                    name="Inward Quantity"
                    fill="#10b981"
                  />
                  <Bar
                    dataKey="outwardQty"
                    name="Outward Quantity"
                    fill="#f97316"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
              Net Value Change
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dailyData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                      border: "1px solid #e2e8f0",
                    }}
                    formatter={(value) => [`₹${value}`, ""]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="net"
                    name="Net Change"
                    stroke="#272f6f"
                    strokeWidth={2}
                    dot={{ r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="monthly">
          <div className="bg-white rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
              Last 3 Days Summary (Value)
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyComparisonData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                      border: "1px solid #e2e8f0",
                    }}
                    formatter={(value) => [`₹${value}`, ""]}
                  />
                  <Legend />
                  <Bar dataKey="value" name="Value">
                    {monthlyComparisonData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index === 0 ? "#10b981" : "#f97316"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                <h3 className="text-sm font-medium text-emerald-700 mb-2">
                  Last 3 Days Inward
                </h3>
                <p className="text-2xl font-bold">
                  ₹{data.system.last3Days.ALL_PRODUCTS.inward_amount.toFixed(2)}
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  {data.system.last3Days.ALL_PRODUCTS.inward_quantity.toFixed(
                    2
                  )}{" "}
                  units
                </p>
              </div>

              <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                <h3 className="text-sm font-medium text-amber-700 mb-2">
                  Last 3 Days Outward
                </h3>
                <p className="text-2xl font-bold">
                  ₹{data.system.last3Days.ALL_PRODUCTS.outward_cost.toFixed(2)}
                </p>
                <p className="text-xs text-amber-600 mt-1">
                  {data.system.last3Days.ALL_PRODUCTS.outward_quantity.toFixed(
                    2
                  )}{" "}
                  units
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-4 shadow-sm mt-4">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
              Last 3 Days Summary (Quantity)
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyComparisonQtyData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                      border: "1px solid #e2e8f0",
                    }}
                    formatter={(value) => [`${value} units`, ""]}
                  />
                  <Legend />
                  <Bar dataKey="value" name="Quantity">
                    {monthlyComparisonQtyData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index === 0 ? "#10b981" : "#f97316"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="distribution">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border p-4 shadow-sm">
              <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
                Value Distribution
              </h2>
              <div className="h-80 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        borderRadius: "0.375rem",
                        border: "1px solid #e2e8f0",
                      }}
                      formatter={(value) => [`₹${value}`, ""]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 flex items-center">
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{
                        width: `${
                          (data.system.total.ALL_PRODUCTS.inward_amount /
                            (data.system.total.ALL_PRODUCTS.inward_amount +
                              data.system.total.ALL_PRODUCTS.outward_cost ||
                              1)) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-emerald-700 mt-1">
                    Inward: ₹
                    {data.system.total.ALL_PRODUCTS.inward_amount.toFixed(2)}
                  </p>
                </div>
                <div className="mx-2 text-xs text-gray-400">vs</div>
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{
                        width: `${
                          (data.system.total.ALL_PRODUCTS.outward_cost /
                            (data.system.total.ALL_PRODUCTS.inward_amount +
                              data.system.total.ALL_PRODUCTS.outward_cost ||
                              1)) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-amber-700 mt-1">
                    Outward: ₹
                    {data.system.total.ALL_PRODUCTS.outward_cost.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border p-4 shadow-sm">
              <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
                Quantity Distribution
              </h2>
              <div className="h-80 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieDataQuantity}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {pieDataQuantity.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        borderRadius: "0.375rem",
                        border: "1px solid #e2e8f0",
                      }}
                      formatter={(value) => [`${value} units`, ""]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 flex items-center">
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{
                        width: `${
                          (data.system.total.ALL_PRODUCTS.inward_quantity /
                            (data.system.total.ALL_PRODUCTS.inward_quantity +
                              data.system.total.ALL_PRODUCTS.outward_quantity ||
                              1)) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-emerald-700 mt-1">
                    Inward:{" "}
                    {data.system.total.ALL_PRODUCTS.inward_quantity.toFixed(2)}{" "}
                    units
                  </p>
                </div>
                <div className="mx-2 text-xs text-gray-400">vs</div>
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{
                        width: `${
                          (data.system.total.ALL_PRODUCTS.outward_quantity /
                            (data.system.total.ALL_PRODUCTS.inward_quantity +
                              data.system.total.ALL_PRODUCTS.outward_quantity ||
                              1)) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-amber-700 mt-1">
                    Outward:{" "}
                    {data.system.total.ALL_PRODUCTS.outward_quantity.toFixed(2)}{" "}
                    units
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-4 shadow-sm mt-6">
            <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
              Inventory Balance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div
                className={`rounded-lg p-4 border ${
                  netTotal >= 0
                    ? "bg-emerald-50 border-emerald-100"
                    : "bg-red-50 border-red-100"
                }`}
              >
                <h3
                  className={`text-sm font-medium mb-2 ${
                    netTotal >= 0 ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  Value Balance
                </h3>
                <p
                  className={`text-3xl font-bold ${
                    netTotal >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  ₹{netTotal.toFixed(2)}
                </p>
                <p
                  className={`text-xs mt-1 ${
                    netTotal >= 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {netTotal >= 0
                    ? "Positive balance (more inward than outward)"
                    : "Negative balance (more outward than inward)"}
                </p>
              </div>

              <div
                className={`rounded-lg p-4 border ${
                  data.system.total.ALL_PRODUCTS.inward_quantity -
                    data.system.total.ALL_PRODUCTS.outward_quantity >=
                  0
                    ? "bg-emerald-50 border-emerald-100"
                    : "bg-red-50 border-red-100"
                }`}
              >
                <h3
                  className={`text-sm font-medium mb-2 ${
                    data.system.total.ALL_PRODUCTS.inward_quantity -
                      data.system.total.ALL_PRODUCTS.outward_quantity >=
                    0
                      ? "text-emerald-700"
                      : "text-red-700"
                  }`}
                >
                  Quantity Balance
                </h3>
                <p
                  className={`text-3xl font-bold ${
                    data.system.total.ALL_PRODUCTS.inward_quantity -
                      data.system.total.ALL_PRODUCTS.outward_quantity >=
                    0
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >
                  {(
                    data.system.total.ALL_PRODUCTS.inward_quantity -
                    data.system.total.ALL_PRODUCTS.outward_quantity
                  ).toFixed(2)}{" "}
                  units
                </p>
                <p
                  className={`text-xs mt-1 ${
                    data.system.total.ALL_PRODUCTS.inward_quantity -
                      data.system.total.ALL_PRODUCTS.outward_quantity >=
                    0
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >
                  {data.system.total.ALL_PRODUCTS.inward_quantity -
                    data.system.total.ALL_PRODUCTS.outward_quantity >=
                  0
                    ? "Positive balance (more inward than outward)"
                    : "Negative balance (more outward than inward)"}
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Daily Breakdown Table */}
      <div className="bg-white rounded-lg border p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-[#272f6f] mb-4">
          Inventory Summary
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Period
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Inward Value
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Inward Qty
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Outward Value
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Outward Qty
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Net Value
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Today
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                  ₹{data.system.today.ALL_PRODUCTS.inward_amount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                  {data.system.today.ALL_PRODUCTS.inward_quantity.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-700">
                  ₹{data.system.today.ALL_PRODUCTS.outward_cost.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-700">
                  {data.system.today.ALL_PRODUCTS.outward_quantity.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      data.system.today.ALL_PRODUCTS.inward_amount -
                        data.system.today.ALL_PRODUCTS.outward_cost >
                      0
                        ? "bg-emerald-100 text-emerald-800"
                        : data.system.today.ALL_PRODUCTS.inward_amount -
                            data.system.today.ALL_PRODUCTS.outward_cost <
                          0
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {data.system.today.ALL_PRODUCTS.inward_amount -
                      data.system.today.ALL_PRODUCTS.outward_cost >
                    0
                      ? "+"
                      : ""}
                    ₹
                    {(
                      data.system.today.ALL_PRODUCTS.inward_amount -
                      data.system.today.ALL_PRODUCTS.outward_cost
                    ).toFixed(2)}
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Last 3 Days
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                  ₹{data.system.last3Days.ALL_PRODUCTS.inward_amount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                  {data.system.last3Days.ALL_PRODUCTS.inward_quantity.toFixed(
                    2
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-700">
                  ₹{data.system.last3Days.ALL_PRODUCTS.outward_cost.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-700">
                  {data.system.last3Days.ALL_PRODUCTS.outward_quantity.toFixed(
                    2
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      data.system.last3Days.ALL_PRODUCTS.inward_amount -
                        data.system.last3Days.ALL_PRODUCTS.outward_cost >
                      0
                        ? "bg-emerald-100 text-emerald-800"
                        : data.system.last3Days.ALL_PRODUCTS.inward_amount -
                            data.system.last3Days.ALL_PRODUCTS.outward_cost <
                          0
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {data.system.last3Days.ALL_PRODUCTS.inward_amount -
                      data.system.last3Days.ALL_PRODUCTS.outward_cost >
                    0
                      ? "+"
                      : ""}
                    ₹
                    {(
                      data.system.last3Days.ALL_PRODUCTS.inward_amount -
                      data.system.last3Days.ALL_PRODUCTS.outward_cost
                    ).toFixed(2)}
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  Total
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                  ₹{data.system.total.ALL_PRODUCTS.inward_amount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-700">
                  {data.system.total.ALL_PRODUCTS.inward_quantity.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-700">
                  ₹{data.system.total.ALL_PRODUCTS.outward_cost.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-700">
                  {data.system.total.ALL_PRODUCTS.outward_quantity.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      data.system.total.ALL_PRODUCTS.inward_amount -
                        data.system.total.ALL_PRODUCTS.outward_cost >
                      0
                        ? "bg-emerald-100 text-emerald-800"
                        : data.system.total.ALL_PRODUCTS.inward_amount -
                            data.system.total.ALL_PRODUCTS.outward_cost <
                          0
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {data.system.total.ALL_PRODUCTS.inward_amount -
                      data.system.total.ALL_PRODUCTS.outward_cost >
                    0
                      ? "+"
                      : ""}
                    ₹
                    {(
                      data.system.total.ALL_PRODUCTS.inward_amount -
                      data.system.total.ALL_PRODUCTS.outward_cost
                    ).toFixed(2)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

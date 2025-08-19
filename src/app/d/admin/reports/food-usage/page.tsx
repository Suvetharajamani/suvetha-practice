"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, Search } from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Treemap,
  LineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useQuery } from "@tanstack/react-query";
import client from "@/lib/client";

// Define the interface for the food usage data
interface FoodUsageItem {
  menu: string;
  userType: string;
  ingredient: string;
  unit: string;
  totalOrderCount: number;
  ingredientUsed: number;
  orders: {
    orderId: string;
    orderDate: string;
    count: number;
    foodType: string;
  }[];
  estimatedCostPerPortion: number;
  quantityPerPortion: number;
}

export default function FoodUsagePage() {
  const { data, isLoading, error } = useQuery<FoodUsageItem[]>({
    queryKey: ["reports", "ingredient-usage"],
    queryFn: async () => {
      const { data } = await client.get("/reports/graph-ingredient-usage");
      return data;
    },
  });

  const [selectedMenu, setSelectedMenu] = useState<string>("all");
  const [selectedIngredient, setSelectedIngredient] = useState<string>("all");
  const [selectedUserType, setSelectedUserType] = useState<string>("all");
  const [selectedFoodType, setSelectedFoodType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dateRange, setDateRange] = useState<string>("all");

  // Extract unique values for filters
  const uniqueMenus = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.map((item) => item.menu)));
  }, [data]);

  const uniqueIngredients = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.map((item) => item.ingredient)))
      .filter((ingredient) => ingredient !== "Unknown")
      .sort();
  }, [data]);

  const uniqueUserTypes = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.map((item) => item.userType)));
  }, [data]);

  const uniqueFoodTypes = useMemo(() => {
    if (!data) return [];
    if (!data.length) return [];
    const foodTypes = new Set<string>();
    data.forEach((item) => {
      item.orders.forEach((order) => {
        foodTypes.add(order.foodType);
      });
    });
    return Array.from(foodTypes);
  }, [data]);

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    if (!data || !data.length) return [];

    return data.filter((item) => {
      const menuMatch = selectedMenu === "all" || item.menu === selectedMenu;
      const ingredientMatch =
        selectedIngredient === "all" || item.ingredient === selectedIngredient;
      const userTypeMatch =
        selectedUserType === "all" || item.userType === selectedUserType;

      // Filter by food type
      let foodTypeMatch = true;
      if (selectedFoodType !== "all") {
        foodTypeMatch = item.orders.some(
          (order) => order.foodType === selectedFoodType
        );
      }

      // Filter by search query
      const searchMatch =
        searchQuery === "" ||
        item.menu.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.ingredient.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.userType.toLowerCase().includes(searchQuery.toLowerCase());

      // Filter by date range
      let dateMatch = true;
      if (dateRange !== "all") {
        const now = new Date();
        const daysAgo =
          dateRange === "today" ? 1 : dateRange === "week" ? 7 : 30;
        const cutoffDate = new Date(now.setDate(now.getDate() - daysAgo));

        dateMatch = item.orders.some((order) => {
          const orderDate = new Date(order.orderDate);
          return orderDate >= cutoffDate;
        });
      }

      return (
        menuMatch &&
        ingredientMatch &&
        userTypeMatch &&
        foodTypeMatch &&
        searchMatch &&
        dateMatch
      );
    });
  }, [
    data,
    selectedMenu,
    selectedIngredient,
    selectedUserType,
    selectedFoodType,
    searchQuery,
    dateRange,
  ]);

  // Aggregate data for charts
  const ingredientUsageByMenu = useMemo(() => {
    if (!filteredData.length) return [];

    const usageMap = new Map();

    filteredData.forEach((item) => {
      const key = item.menu;
      if (!usageMap.has(key)) {
        usageMap.set(key, {
          name: key,
          totalUsed: 0,
          totalCost: 0,
          count: 0,
        });
      }

      const entry = usageMap.get(key);
      entry.totalUsed += item.ingredientUsed;
      entry.totalCost += item.estimatedCostPerPortion * item.totalOrderCount;
      entry.count += 1;
    });

    return Array.from(usageMap.values())
      .sort((a, b) => b.totalCost - a.totalCost)
      .slice(0, 10);
  }, [filteredData]);

  const ingredientUsageByType = useMemo(() => {
    if (!filteredData.length) return [];

    const usageMap = new Map();

    filteredData.forEach((item) => {
      if (item.ingredient === "Unknown") return;

      const key = item.ingredient;
      if (!usageMap.has(key)) {
        usageMap.set(key, {
          name: key,
          value: 0,
          cost: 0,
          unit: item.unit,
        });
      }

      const entry = usageMap.get(key);
      entry.value += item.ingredientUsed;
      entry.cost += item.estimatedCostPerPortion * item.totalOrderCount;
    });

    return Array.from(usageMap.values())
      .sort((a, b) => b.value - a.value)
      .slice(0, 15);
  }, [filteredData]);

  const usageByUserType = useMemo(() => {
    if (!filteredData.length) return [];

    const usageMap = new Map();

    filteredData.forEach((item) => {
      const key = item.userType;
      if (!usageMap.has(key)) {
        usageMap.set(key, {
          name: key,
          totalCost: 0,
          totalQuantity: 0,
        });
      }

      const entry = usageMap.get(key);
      entry.totalCost += item.estimatedCostPerPortion * item.totalOrderCount;
      entry.totalQuantity += item.ingredientUsed;
    });

    return Array.from(usageMap.values());
  }, [filteredData]);

  const usageByFoodType = useMemo(() => {
    if (!filteredData.length) return [];

    const usageMap = new Map();

    filteredData.forEach((item) => {
      item.orders.forEach((order) => {
        const key = order.foodType;
        if (!usageMap.has(key)) {
          usageMap.set(key, {
            name: key,
            totalCost: 0,
            totalQuantity: 0,
            orderCount: 0,
          });
        }

        // Calculate proportional usage for this order
        const orderProportion = order.count / item.totalOrderCount;
        const ingredientForOrder = item.ingredientUsed * orderProportion;
        const costForOrder = item.estimatedCostPerPortion * order.count;

        const entry = usageMap.get(key);
        entry.totalCost += costForOrder;
        entry.totalQuantity += ingredientForOrder;
        entry.orderCount += order.count;
      });
    });

    return Array.from(usageMap.values());
  }, [filteredData]);

  const timeSeriesData = useMemo(() => {
    if (!filteredData.length) return [];

    const timeMap = new Map();

    filteredData.forEach((item) => {
      item.orders.forEach((order) => {
        // Format date for display (just the date part)
        const orderDate = format(parseISO(order.orderDate), "yyyy-MM-dd");

        if (!timeMap.has(orderDate)) {
          timeMap.set(orderDate, {
            date: orderDate,
            totalCost: 0,
            totalQuantity: 0,
            orderCount: 0,
          });
        }

        // Calculate proportional usage for this order
        const orderProportion = order.count / item.totalOrderCount;
        const ingredientForOrder = item.ingredientUsed * orderProportion;
        const costForOrder = item.estimatedCostPerPortion * order.count;

        const entry = timeMap.get(orderDate);
        entry.totalCost += costForOrder;
        entry.totalQuantity += ingredientForOrder;
        entry.orderCount += order.count;
      });
    });

    // Sort by date
    return Array.from(timeMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [filteredData]);

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    if (!filteredData.length)
      return {
        totalIngredientUsed: 0,
        totalCost: 0,
        uniqueIngredients: 0,
        totalOrders: 0,
      };

    const uniqueIngredients = new Set(
      filteredData.map((item) => item.ingredient)
    );
    const uniqueOrders = new Set();

    let totalIngredientUsed = 0;
    let totalCost = 0;

    filteredData.forEach((item) => {
      totalIngredientUsed += item.ingredientUsed;
      totalCost += item.estimatedCostPerPortion * item.totalOrderCount;

      item.orders.forEach((order) => {
        uniqueOrders.add(order.orderId);
      });
    });

    return {
      totalIngredientUsed,
      totalCost,
      uniqueIngredients: uniqueIngredients.size,
      totalOrders: uniqueOrders.size,
    };
  }, [filteredData]);

  // Colors for charts
  const COLORS = [
    "#10b981",
    "#f97316",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#f43f5e",
    "#14b8a6",
    "#f59e0b",
    "#6366f1",
    "#a855f7",
    "#06b6d4",
    "#22c55e",
    "#eab308",
    "#ef4444",
    "#64748b",
  ];

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700 mx-auto mb-4"></div>
          <p className="text-emerald-800">Loading food usage data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-red-500 mb-4">Error loading data</div>
          <p className="text-gray-600">
            There was a problem fetching the food usage data. Please try again
            later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="bg-white rounded-lg border p-6 shadow-sm mb-6">
        <h1 className="text-2xl font-bold text-[#272f6f] mb-2">
          Food Usage Analytics
        </h1>
        <p className="text-gray-500">
          Detailed analysis of ingredient consumption across menu items, user
          types, and meal times
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Ingredients Used
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summaryStats.totalIngredientUsed.toFixed(2)} units
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Across {summaryStats.uniqueIngredients} unique ingredients
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{summaryStats.totalCost.toFixed(2)}
            </div>
            <p className="text-xs text-gray-500 mt-1">Estimated total cost</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.totalOrders}</div>
            <p className="text-xs text-gray-500 mt-1">Unique order count</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Avg. Cost Per Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹
              {summaryStats.totalOrders
                ? (summaryStats.totalCost / summaryStats.totalOrders).toFixed(2)
                : "0.00"}
            </div>
            <p className="text-xs text-gray-500 mt-1">Average cost per order</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Filters</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedMenu("all");
                setSelectedIngredient("all");
                setSelectedUserType("all");
                setSelectedFoodType("all");
                setSearchQuery("");
                setDateRange("all");
              }}
            >
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Menu Item
              </label>
              <Select value={selectedMenu} onValueChange={setSelectedMenu}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select menu item" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Menu Items</SelectItem>
                  {uniqueMenus.map((menu) => (
                    <SelectItem key={menu} value={menu}>
                      {menu.length > 40 ? `${menu.substring(0, 40)}...` : menu}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Ingredient
              </label>
              <Select
                value={selectedIngredient}
                onValueChange={setSelectedIngredient}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select ingredient" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ingredients</SelectItem>
                  {uniqueIngredients.map((ingredient) => (
                    <SelectItem key={ingredient} value={ingredient}>
                      {ingredient}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                User Type
              </label>
              <Select
                value={selectedUserType}
                onValueChange={setSelectedUserType}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select user type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All User Types</SelectItem>
                  {uniqueUserTypes.map((userType) => (
                    <SelectItem key={userType} value={userType}>
                      {userType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Meal Type
              </label>
              <Select
                value={selectedFoodType}
                onValueChange={setSelectedFoodType}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select meal type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Meal Types</SelectItem>
                  {uniqueFoodTypes.map((foodType) => (
                    <SelectItem key={foodType} value={foodType}>
                      {foodType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Date Range
              </label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                <Input
                  placeholder="Search menu, ingredient..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          </div>

          {/* Active filters */}
          {(selectedMenu !== "all" ||
            selectedIngredient !== "all" ||
            selectedUserType !== "all" ||
            selectedFoodType !== "all" ||
            dateRange !== "all" ||
            searchQuery !== "") && (
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedMenu !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 hover:bg-blue-200"
                >
                  Menu:{" "}
                  {selectedMenu.length > 20
                    ? `${selectedMenu.substring(0, 20)}...`
                    : selectedMenu}
                </Badge>
              )}
              {selectedIngredient !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                >
                  Ingredient: {selectedIngredient}
                </Badge>
              )}
              {selectedUserType !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-purple-100 text-purple-800 hover:bg-purple-200"
                >
                  User Type: {selectedUserType}
                </Badge>
              )}
              {selectedFoodType !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-amber-100 text-amber-800 hover:bg-amber-200"
                >
                  Meal Type: {selectedFoodType}
                </Badge>
              )}
              {dateRange !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
                >
                  Date:{" "}
                  {dateRange === "today"
                    ? "Today"
                    : dateRange === "week"
                    ? "Last 7 Days"
                    : "Last 30 Days"}
                </Badge>
              )}
              {searchQuery !== "" && (
                <Badge
                  variant="secondary"
                  className="bg-rose-100 text-rose-800 hover:bg-rose-200"
                >
                  Search: {searchQuery}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-4 mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
          <TabsTrigger value="users">User Analysis</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Top Menu Items by Cost
                </CardTitle>
                <CardDescription>
                  Total estimated cost by menu item
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ChartContainer
                    config={{
                      totalCost: {
                        label: "Total Cost (₹)",
                        color: "hsl(var(--chart-1))",
                      },
                    }}
                    className="h-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={ingredientUsageByMenu}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis
                          dataKey="name"
                          type="category"
                          width={120}
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) =>
                            value.length > 15
                              ? `${value.substring(0, 15)}...`
                              : value
                          }
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar
                          dataKey="totalCost"
                          name="Total Cost (₹)"
                          fill="var(--color-totalCost)"
                        >
                          {ingredientUsageByMenu.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Usage by Meal Type
                </CardTitle>
                <CardDescription>
                  Ingredient usage distribution by meal type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={usageByFoodType}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="totalCost"
                        nameKey="name"
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {usageByFoodType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            // fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name, props) => [
                          //@ts-ignore
                          `₹${value.toFixed(2)}`,
                          name,
                        ]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Ingredient Usage Over Time
                </CardTitle>
                <CardDescription>
                  Daily ingredient usage and order count
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ChartContainer
                    config={{
                      totalQuantity: {
                        label: "Ingredient Quantity",
                        color: "hsl(var(--chart-1))",
                      },
                      orderCount: {
                        label: "Order Count",
                        color: "hsl(var(--chart-2))",
                      },
                    }}
                    className="h-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={timeSeriesData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis
                          yAxisId="left"
                          orientation="left"
                          stroke="var(--color-totalQuantity)"
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          stroke="var(--color-orderCount)"
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="totalQuantity"
                          name="Ingredient Quantity"
                          stroke="var(--color-totalQuantity)"
                          activeDot={{ r: 8 }}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="orderCount"
                          name="Order Count"
                          stroke="var(--color-orderCount)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Ingredients Tab */}
        <TabsContent value="ingredients" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Top Ingredients by Usage
                </CardTitle>
                <CardDescription>Quantity of ingredients used</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={ingredientUsageByType}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={120}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(value, name, props) => [
                          //@ts-ignore
                          `${value.toFixed(2)} ${props.payload.unit}`,
                          name,
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="value" name="Quantity Used" fill="#10b981">
                        {ingredientUsageByType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Top Ingredients by Cost
                </CardTitle>
                <CardDescription>
                  Total cost of ingredients used
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={ingredientUsageByType}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={120}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(value, name, props) => [
                          //@ts-ignore
                          `₹${value.toFixed(2)}`,
                          name,
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="cost" name="Total Cost (₹)" fill="#3b82f6">
                        {ingredientUsageByType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Ingredient Usage Distribution
                </CardTitle>
                <CardDescription>
                  Proportional usage of ingredients by quantity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <Treemap
                      data={ingredientUsageByType}
                      dataKey="value"
                      nameKey="name"
                      aspectRatio={4 / 3}
                      // stroke="#fff"
                    >
                      <Tooltip
                        formatter={(value, name, props) => [
                          //@ts-ignore
                          `${value.toFixed(2)} ${props.payload.unit}`,
                          name,
                        ]}
                      />
                      {ingredientUsageByType.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Treemap>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg text-[#272f6f]">
                Detailed Ingredient Usage
              </CardTitle>
              <CardDescription>
                Breakdown of ingredient usage by menu item
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ingredient</TableHead>
                      <TableHead>Menu Item</TableHead>
                      <TableHead>User Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead className="text-right">Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData
                      .filter((item) => item.ingredient !== "Unknown")
                      .sort((a, b) => b.ingredientUsed - a.ingredientUsed)
                      .slice(0, 100)
                      .map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">
                            {item.ingredient}
                          </TableCell>
                          <TableCell
                            className="max-w-[200px] truncate"
                            title={item.menu}
                          >
                            {item.menu}
                          </TableCell>
                          <TableCell>{item.userType}</TableCell>
                          <TableCell>
                            {item.ingredientUsed.toFixed(2)}
                          </TableCell>
                          <TableCell>{item.unit}</TableCell>
                          <TableCell className="text-right">
                            ₹
                            {(
                              item.estimatedCostPerPortion *
                              item.totalOrderCount
                            ).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Usage by User Type
                </CardTitle>
                <CardDescription>Total cost by user category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={usageByUserType}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="totalCost"
                        nameKey="name"
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {usageByUserType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name, props) => [
                          //@ts-ignore
                          `₹${value.toFixed(2)}`,
                          name,
                        ]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Quantity by User Type
                </CardTitle>
                <CardDescription>
                  Total ingredient quantity by user category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={usageByUserType}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip
                        // @ts-ignore
                        formatter={(value, name) => [value.toFixed(2), name]}
                      />
                      <Legend />
                      <Bar
                        dataKey="totalQuantity"
                        name="Total Quantity"
                        fill="#10b981"
                      >
                        {usageByUserType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  User Type Comparison
                </CardTitle>
                <CardDescription>
                  Cost vs. quantity analysis by user type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={usageByUserType}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis
                        yAxisId="left"
                        orientation="left"
                        stroke="#8884d8"
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#82ca9d"
                      />
                      <Tooltip
                        formatter={(value, name) => {
                          if (name === "Total Cost")
                            // @ts-ignore
                            return [`₹${value.toFixed(2)}`, name];
                          // @ts-ignore
                          return [value.toFixed(2), name];
                        }}
                      />
                      <Legend />
                      <Bar
                        yAxisId="left"
                        dataKey="totalCost"
                        name="Total Cost"
                        fill="#8884d8"
                      >
                        {usageByUserType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Bar>
                      <Bar
                        yAxisId="right"
                        dataKey="totalQuantity"
                        name="Total Quantity"
                        fill="#82ca9d"
                      >
                        {usageByUserType.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[(index + 5) % COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg text-[#272f6f]">
                User Type Breakdown
              </CardTitle>
              <CardDescription>
                Detailed analysis by user category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {usageByUserType.map((userType, index) => (
                    <Collapsible key={index} className="border rounded-md">
                      <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-gray-50">
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-3"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                          <span className="font-medium">{userType.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-500">
                            ₹{userType.totalCost.toFixed(2)}
                          </span>
                          <ChevronDown className="h-4 w-4" />
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="p-4 pt-0 border-t">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div>
                            <h4 className="text-sm font-medium mb-2">
                              Cost Metrics
                            </h4>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">
                                  Total Cost:
                                </span>
                                <span className="font-medium">
                                  ₹{userType.totalCost.toFixed(2)}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">
                                  % of Total Cost:
                                </span>
                                <span className="font-medium">
                                  {(
                                    (userType.totalCost /
                                      summaryStats.totalCost) *
                                    100
                                  ).toFixed(2)}
                                  %
                                </span>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium mb-2">
                              Quantity Metrics
                            </h4>
                            <div className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">
                                  Total Quantity:
                                </span>
                                <span className="font-medium">
                                  {userType.totalQuantity.toFixed(2)} units
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">
                                  % of Total Quantity:
                                </span>
                                <span className="font-medium">
                                  {(
                                    (userType.totalQuantity /
                                      summaryStats.totalIngredientUsed) *
                                    100
                                  ).toFixed(2)}
                                  %
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg text-[#272f6f]">
                Usage Timeline
              </CardTitle>
              <CardDescription>
                Daily ingredient usage and cost trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ChartContainer
                  config={{
                    totalCost: {
                      label: "Total Cost (₹)",
                      color: "hsl(var(--chart-1))",
                    },
                    totalQuantity: {
                      label: "Ingredient Quantity",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={timeSeriesData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis
                        yAxisId="left"
                        orientation="left"
                        stroke="var(--color-totalCost)"
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="var(--color-totalQuantity)"
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="totalCost"
                        name="Total Cost (₹)"
                        stroke="var(--color-totalCost)"
                        activeDot={{ r: 8 }}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="totalQuantity"
                        name="Ingredient Quantity"
                        stroke="var(--color-totalQuantity)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Daily Cost Trend
                </CardTitle>
                <CardDescription>Cost analysis over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={timeSeriesData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip
                        formatter={(value) => [
                          //@ts-ignore
                          `₹${value.toFixed(2)}`,
                          "Total Cost",
                        ]}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="totalCost"
                        name="Total Cost"
                        stroke="#8884d8"
                        fill="#8884d8"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-[#272f6f]">
                  Daily Order Count
                </CardTitle>
                <CardDescription>Number of orders over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={timeSeriesData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip
                        formatter={(value) => [
                          `${value} orders`,
                          "Order Count",
                        ]}
                      />
                      <Legend />
                      <Bar
                        dataKey="orderCount"
                        name="Order Count"
                        fill="#10b981"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg text-[#272f6f]">
                Daily Activity Log
              </CardTitle>
              <CardDescription>
                Chronological record of ingredient usage
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Ingredients Used</TableHead>
                      <TableHead className="text-right">Total Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timeSeriesData
                      .sort(
                        (a, b) =>
                          new Date(b.date).getTime() -
                          new Date(a.date).getTime()
                      )
                      .map((day, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">
                            {day.date}
                          </TableCell>
                          <TableCell>{day.orderCount}</TableCell>
                          <TableCell>
                            {day.totalQuantity.toFixed(2)} units
                          </TableCell>
                          <TableCell className="text-right">
                            ₹{day.totalCost.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

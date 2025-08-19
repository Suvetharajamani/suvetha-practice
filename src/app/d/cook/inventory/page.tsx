"use client";

import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import client from "@/lib/client";
import { useQuery } from "@tanstack/react-query";
import { RefreshCcw, Search, ShoppingCart, Store } from "lucide-react";
import { useState } from "react";
import { columns } from "./columns";
import { KitchenInventory } from "@anujs.dev/inventory-types-utils";
import { LoadingButton } from "@/components/ui/loading-button";

export default function KitchenInventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const user = useQuery({
    queryFn: async () => {
      const { data } = await client.get("auth/me");
      return data;
    },
    queryKey: ["user"],
  });

  const {
    data: kitchens,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery({
    enabled: user.isSuccess,
    queryKey: ["kitchen inventory", user.data?.kitchen.id],
    queryFn: async () => {
      const { data } = await client.get(
        `kitchen-inventory/${user.data.kitchen.id}`
      );
      return data;
    },
  });

  // Filter inventory based on search term
  const filteredInventory =
    searchTerm && kitchens
      ? kitchens.filter((item: KitchenInventory) =>
          item.inventory.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : kitchens;

  // Count low stock items (less than 5 units)
  const lowStockCount =
    kitchens?.filter((item: KitchenInventory) => Number(item.stock) < 5)
      .length || 0;

  if (isLoading || user.isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-[300px] mb-4" />
        <Skeleton className="h-4 w-[200px] mb-6" />
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <div className="flex justify-between items-center">
              <Skeleton className="h-5 w-[200px]" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-[120px]" />
                <Skeleton className="h-9 w-[100px]" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[400px] w-full flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                <p className="text-emerald-800">Loading inventory data...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || user.isError) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-1">
          Kitchen Inventory
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          View and manage your kitchen's inventory items
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load inventory data
          </p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the inventory information
          </p>
          <Button
            onClick={() => refetch()}
            variant="outline"
            className="border-red-200 text-red-700 hover:bg-red-50"
          >
            <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Kitchen Inventory
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and manage your kitchen's inventory items
          </p>
        </div>
        <LoadingButton
          variant="outline"
          onClick={() => refetch()}
          loading={isRefetching}
          className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
        </LoadingButton>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Items</p>
                <p className="text-2xl font-bold text-emerald-800">
                  {kitchens?.length || 0}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600">Low Stock</p>
                <p className="text-2xl font-bold text-amber-800">
                  {lowStockCount}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Kitchen</p>
                <p className="text-lg font-bold text-blue-800 truncate max-w-[180px]">
                  {user.data?.kitchen.name}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Store className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
              <Store className="mr-2 h-5 w-5 text-emerald-600" />
              {user.data?.kitchen.name} Inventory
              {kitchens?.length > 0 && (
                <Badge className="ml-2 bg-emerald-100 text-emerald-800 border-emerald-200">
                  {kitchens.length} items
                </Badge>
              )}
            </CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search inventory..."
                className="pl-9 max-w-xs h-9 border-gray-200 focus:ring-emerald-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredInventory && filteredInventory.length > 0 ? (
            <DataTable
              refetch={refetch}
              columns={columns}
              data={filteredInventory}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm
                  ? `No inventory items matching "${searchTerm}" found`
                  : "No inventory items found"}
              </p>
              {searchTerm && (
                <Button
                  variant="outline"
                  className="mt-4 border-gray-200"
                  onClick={() => setSearchTerm("")}
                >
                  Clear Search
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

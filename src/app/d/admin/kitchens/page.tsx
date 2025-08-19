"use client";

import { DataTable } from "./data-table";
import { columns } from "./columns";
import { useQuery } from "@tanstack/react-query";
import client from "@/lib/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCcw, Search, Store } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { KitchenInventory } from "@anujs.dev/inventory-types-utils";
import { LoadingButton } from "@/components/ui/loading-button";

export default function KitchenInventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: kitchens,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["kitchen inventories"],
    queryFn: async () => {
      const { data } = await client.get("kitchen-inventory");
      return data;
    },
    select(data) {
      const grouped = data.reduce((acc: any, item: KitchenInventory) => {
        const kitchenId = item.kitchen.id;
        const kitchenName = item.kitchen.name;

        if (!acc[kitchenId]) {
          acc[kitchenId] = {
            id: kitchenId,
            name: kitchenName,
            inventories: [],
          };
        }

        acc[kitchenId].inventories.push({
          id: item.inventory.id,
          kid: item.id,
          name: item.inventory.name,
          stock: item.stock,
          unit: item.unit,
          updated_at: item.updated_at,
        });

        return acc;
      }, {});

      return Object.values(grouped);
    },
  });

  if (isLoading) {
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

  if (isError) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-1">
          Kitchen Inventories
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          View and manage inventory across all kitchens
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

  if (!kitchens || kitchens.length === 0) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-1">
          Kitchen Inventories
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          View and manage inventory across all kitchens
        </p>

        <Card className="border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Store className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No Kitchens Found
            </h3>
            <p className="text-gray-500 max-w-md text-center">
              There are no kitchens with inventory items in the system. Please
              add kitchens and inventory items first.
            </p>
            <LoadingButton
              variant="outline"
              className="mt-6 border-gray-200"
              onClick={() => refetch()}
              loading={isRefetching}
            >
              <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
            </LoadingButton>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Kitchen Inventories
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and manage inventory across all kitchens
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

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-emerald-800">
              Inventory by Kitchen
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
          {/* @ts-ignore */}
          <Tabs defaultValue={kitchens[0]?.id ?? ""} className="w-full">
            <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0">
              {kitchens?.map((kitchen: any) => (
                <TabsTrigger
                  key={kitchen.id}
                  value={kitchen.id}
                  className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  {kitchen.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {kitchens?.map((kitchen: any) => {
              // Filter inventories based on search term
              const filteredInventories = kitchen.inventories.filter(
                (inv: any) =>
                  inv.name.toLowerCase().includes(searchTerm.toLowerCase())
              );

              return (
                <TabsContent
                  key={kitchen.id}
                  value={kitchen.id}
                  className="pt-4"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-medium text-emerald-800 flex items-center">
                      <Store className="mr-2 h-4 w-4 text-emerald-600" />
                      {kitchen.name} Inventory
                    </h2>
                    <div className="text-sm text-gray-500">
                      {filteredInventories.length}{" "}
                      {filteredInventories.length === 1 ? "item" : "items"}
                    </div>
                  </div>

                  {filteredInventories.length > 0 ? (
                    <DataTable
                      refetch={refetch}
                      columns={columns}
                      columnVisibility={{
                        kitchen: false,
                      }}
                      data={filteredInventories.map((inv: any) => ({
                        ...inv,
                        kitchen: {
                          id: kitchen.id,
                          name: kitchen.name,
                        },
                      }))}
                    />
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-md border border-gray-200">
                      <p className="text-gray-500">
                        {searchTerm
                          ? `No inventory items matching "${searchTerm}" found in ${kitchen.name}`
                          : `No inventory items found in ${kitchen.name}`}
                      </p>
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

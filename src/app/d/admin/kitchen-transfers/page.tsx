"use client";

import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import client from "@/lib/client";
import { useQueries } from "@tanstack/react-query";
import { RefreshCcw } from "lucide-react";
import { useMemo } from "react";
import { columns } from "./columns";
import { LoadingButton } from "@/components/ui/loading-button";

export default function KitchenTransfersPage() {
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

  function refetch() {
    transfersQuery.refetch();
    logsQuery.refetch();
  }

  const isLoading = transfersQuery.isLoading || logsQuery.isLoading;
  const isError = transfersQuery.isError || logsQuery.isError;

  const combinedData = useMemo(() => {
    if (!transfersQuery.data || !logsQuery.data) return [];
    console.log("Transfers Data:", transfersQuery.data);
    console.log("Logs Data:", logsQuery.data);
    const formattedTransfers = transfersQuery.data.map((entry: any) => ({
      timestamp: entry.created_at,
      source: "system",
      details: entry,
    }));
    const formattedLogs = logsQuery.data.map((entry: any) => {
      return {
        timestamp: entry.timestamp,
        source: "log",
        details: entry,
      };
    });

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
                <p className="text-emerald-800">Loading transfer data...</p>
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
          Kitchen Inventory Transfers
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Track and manage inventory transfers between kitchens
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load transfer data
          </p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the transfer information
          </p>
          <Button
            onClick={refetch}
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
      <h1 className="text-2xl font-bold text-emerald-800 mb-1">
        Kitchen Inventory Transfers
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        Track and manage inventory transfers between kitchens
      </p>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-emerald-800">
              Transfer History
            </CardTitle>
            <div className="flex items-center gap-3">
              <LoadingButton
                variant="outline"
                size="sm"
                onClick={refetch}
                loading={transfersQuery.isRefetching || logsQuery.isRefetching}
                className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
              </LoadingButton>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            // @ts-ignore
            refetch={refetch}
            columns={columns}
            data={combinedData}
          />
        </CardContent>
      </Card>
    </div>
  );
}

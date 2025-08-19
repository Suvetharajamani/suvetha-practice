"use client";

import { DataTable } from "@/components/data-table";
import { useQuery } from "@tanstack/react-query";
import client from "@/lib/client";
import { transferColumns } from "./transfer-columns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeftRight, RefreshCcw, Store } from "lucide-react";
import { LoadingButton } from "@/components/ui/loading-button";

export default function KitchenTransfersPage() {
  const user = useQuery({
    queryFn: async () => {
      const { data } = await client.get("auth/me");
      return data;
    },
    queryKey: ["user"],
  });

  const transfers = useQuery({
    queryKey: ["kitchen-transfers", user.data?.kitchen?.id],
    queryFn: async () => {
      const { data } = await client.get("kitchen-inventory/transfers/kitchen");
      return data;
    },
    enabled: !!user.data?.kitchen?.id,
  });

  if (user.isLoading || transfers.isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-[250px] mb-4" />
        <Skeleton className="h-4 w-[200px] mb-6" />
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="bg-gray-50 border-b border-gray-100">
            <div className="flex justify-between items-center">
              <Skeleton className="h-5 w-[200px]" />
              <Skeleton className="h-9 w-[100px]" />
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

  if (user.isError || transfers.isError) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-1">
          Kitchen Transfers
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          View inventory transfers for your kitchen
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load transfer data
          </p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the transfer information
          </p>
          <Button
            onClick={() => {
              user.refetch();
              transfers.refetch();
            }}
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
            Kitchen Transfers
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and manage inventory transfers for your kitchen
          </p>
        </div>
        <LoadingButton
          variant="outline"
          onClick={() => transfers.refetch()}
          loading={transfers.isRefetching }
          className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
        </LoadingButton>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
              <Store className="mr-2 h-5 w-5 text-emerald-600" />
              {user.data?.kitchen?.name} Transfers
              {transfers.data?.length > 0 && (
                <Badge className="ml-2 bg-emerald-100 text-emerald-800 border-emerald-200">
                  {transfers.data.length} transfers
                </Badge>
              )}
            </CardTitle>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 flex items-center">
              <ArrowLeftRight className="mr-1.5 h-3.5 w-3.5" />
              Inventory Movement
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {transfers.data?.length > 0 ? (
            <DataTable
              refetch={transfers.refetch}
              columns={transferColumns}
              data={transfers.data}
            />
          ) : (
            <div className="text-center py-12 bg-gray-50">
              <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <ArrowLeftRight className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                No transfers found
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                There are no inventory transfers recorded for your kitchen yet.
              </p>
              <Button
                variant="outline"
                className="mt-6 border-gray-200"
                onClick={() => transfers.refetch()}
              >
                <RefreshCcw className="mr-2 h-4 w-4" /> Check Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

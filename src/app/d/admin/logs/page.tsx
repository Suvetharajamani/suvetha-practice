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
import { Skeleton } from "@/components/ui/skeleton";
import client from "@/lib/client";
import { useQuery } from "@tanstack/react-query";
import { FileText, RefreshCcw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { columns } from "./columns";
import { DataTable } from "@/components/data-table";
import { Log, ServiceMappings } from "@anujs.dev/inventory-types-utils";
import { LoadingButton } from "@/components/ui/loading-button";

export default function LogsPage() {
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [filtered, setFiltered] = useState<Log[]>([]);

  const { data, refetch, isLoading, isError, isRefetching } = useQuery<Log[]>({
    queryKey: ["logs"],
    queryFn: async () => {
      const { data } = await client.get("logs/app");
      return data;
    },
  });

  useEffect(() => {
    console.log("data", data);
    console.log("filter", filter);
    console.log("searchTerm", searchTerm);
    if (data) {
      let filteredData = data;

      if (filter !== "all") {
        filteredData = filteredData.filter(
          // @ts-ignore
          (log) => log.context.toLowerCase() === filter.toLowerCase()
        );
      }

      if (searchTerm) {
        filteredData = filteredData.filter(
          (log) =>
            log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
            // @ts-ignore
            (log.user?.name &&
              // @ts-ignore
              log.user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (log.metadata &&
              JSON.stringify(log.metadata)
                .toLowerCase()
                .includes(searchTerm.toLowerCase()))
        );
      }

      setFiltered(filteredData);
    }
  }, [data, filter, searchTerm]);

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <Skeleton className="h-8 w-[200px] mb-4" />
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
                <p className="text-emerald-800">Loading logs...</p>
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
          Application Logs
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          View and filter system logs across all services
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">Failed to load logs</p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the log information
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
            Application Logs
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and filter system logs across all services
          </p>
        </div>
        <LoadingButton
          loading={isRefetching}
          variant="outline"
          onClick={() => refetch()}
          className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
        </LoadingButton>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
              <FileText className="mr-2 h-5 w-5 text-emerald-600" />
              System Logs
              {filtered && (
                <Badge className="ml-2 bg-emerald-100 text-emerald-800 border-emerald-200">
                  {filtered.length} entries
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search logs..."
                  className="pl-9 max-w-xs h-9 border-gray-200 focus:ring-emerald-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select
                value={filter}
                onValueChange={(value) => setFilter(value)}
              >
                <SelectTrigger className="w-[180px] border-gray-200 focus:ring-emerald-500">
                  <SelectValue placeholder="Filter by service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Services</SelectItem>
                  {Object.entries(ServiceMappings).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filtered && filtered.length > 0 ? (
            <DataTable refetch={refetch} columns={columns} data={filtered} />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm || filter !== "all"
                  ? "No logs match your current filters"
                  : "No logs found in the system"}
              </p>
              {(searchTerm || filter !== "all") && (
                <Button
                  variant="outline"
                  className="mt-4 border-gray-200"
                  onClick={() => {
                    setSearchTerm("");
                    setFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

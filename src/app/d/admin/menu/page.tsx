"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import client from "@/lib/client";
import { DataTable } from "@/components/data-table";
import { columns } from "./columns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MultiSelection } from "@/components/ui/multi-selection";
import { DatePicker } from "@/components/ui/date-picker";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Plus, RefreshCcw } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingButton } from "@/components/ui/loading-button";

const createMenuSchema = z.object({
  name: z.string().min(1, "Menu name is required"),
  type: z.array(z.string()).min(1, "At least one food type is required"),
  publishDate: z.date(),
});

type CreateMenuSchema = z.infer<typeof createMenuSchema>;

export default function MenuManagementPage() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<CreateMenuSchema>({
    resolver: zodResolver(createMenuSchema),
    defaultValues: {
      name: "",
      type: [],
    },
  });

  const {
    data: menus,
    isLoading: isMenusLoading,
    refetch,
    isRefetching: isMenuRefetching,
    isError: isMenusError,
  } = useQuery({
    queryKey: ["menu", "active"],
    queryFn: async () => {
      const { data } = await client.get("menu/today/user");
      return data;
    },
  });

  const {
    data: pastMenus,
    isLoading: isPastMenusLoading,
    refetch: refetchPast,
    isRefetching: isPastRefetching,
    isError: isPastMenusError,
  } = useQuery({
    queryKey: ["menu", "past"],
    queryFn: async () => {
      const { data } = await client.get("menu/past");
      return data;
    },
  });

  const {
    data: upcomingMenus,
    isLoading: isUpcomingMenusLoading,
    refetch: refetchUpcoming,
    isRefetching: isUpcomingRefetching,
    isError: isUpcomingMenusError,
  } = useQuery({
    queryKey: ["menu", "upcoming"],
    queryFn: async () => {
      const { data } = await client.get("menu/upcoming");
      return data;
    },
  });

  const { mutate: createMenu, isPending: isCreating } = useMutation({
    mutationFn: async (values: CreateMenuSchema) => {
      return client.post("menu", values);
    },
    onSuccess: () => {
      toast({
        title: "Menu created successfully",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
        className: "bg-green-700 text-white",
      });
      refetch();
      refetchUpcoming();
      refetchPast();
      setOpen(false);
      form.reset();
    },
    // onError: () => {
    //   toast({
    //     title: "Failed to create menu",
    //     description: "Please check your input and try again",
    //     variant: "destructive",
    //   });
    // },
  });

  function onSubmit(values: CreateMenuSchema) {
    createMenu(values);
  }

  const isLoading =
    isMenusLoading || isPastMenusLoading || isUpcomingMenusLoading;
  const isError = isMenusError || isPastMenusError || isUpcomingMenusError;

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-[200px]" />
          <Skeleton className="h-10 w-[120px]" />
        </div>
        <Tabs defaultValue="active">
          <TabsList className="w-full justify-start">
            <Skeleton className="h-10 w-[100px] rounded-md" />
            <Skeleton className="h-10 w-[100px] rounded-md ml-1" />
            <Skeleton className="h-10 w-[100px] rounded-md ml-1" />
          </TabsList>
          <div className="mt-6">
            <Skeleton className="h-6 w-[150px] mb-4" />
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="bg-gray-50 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <Skeleton className="h-5 w-[150px]" />
                  <Skeleton className="h-9 w-[100px]" />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[300px] w-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                    <p className="text-emerald-800">Loading menu data...</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </Tabs>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-emerald-800 mb-1">
          Menu Management
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Create and manage food menus for your kitchens
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load menu data
          </p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the menu information
          </p>
          <div className="flex justify-center gap-3">
            <Button
              onClick={() => {
                refetch();
                refetchPast();
                refetchUpcoming();
              }}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-emerald-800">
            Menu Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create and manage food menus for your kitchens
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen} modal>
          <DialogTrigger asChild>
            <Button className="bg-[#031274] hover:bg-emerald-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> Add Menu
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-emerald-800">
                Add New Menu
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-emerald-700">
                        Menu Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="border-gray-200 focus:ring-emerald-500"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-emerald-700">
                        Food Type
                      </FormLabel>
                      <FormControl>
                        <MultiSelection
                          options={[
                            { label: "Breakfast", value: "BREAKFAST" },
                            { label: "Lunch", value: "LUNCH" },
                            { label: "Dinner", value: "DINNER" },
                            { label: "Snacks", value: "SNACKS" },
                          ]}
                          value={field.value}
                          onValueSelected={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="publishDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-emerald-700">
                        Publish Date
                      </FormLabel>
                      <FormControl>
                        <DatePicker
                          fromDate={new Date()}
                          date={field.value}
                          setDate={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full bg-[#031274] hover:bg-emerald-700 text-white"
                  disabled={isCreating}
                >
                  {isCreating ? "Creating..." : "Add Menu"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0">
          <TabsTrigger
            value="active"
            className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Active Menus
          </TabsTrigger>
          <TabsTrigger
            value="upcoming"
            className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Upcoming Menus
          </TabsTrigger>
          <TabsTrigger
            value="past"
            className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            Previous Menus
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-semibold text-emerald-800">
                  Active Menus
                </CardTitle>
                <LoadingButton
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  loading={isMenuRefetching}
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
                </LoadingButton>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                refetch={refetch}
                columns={columns}
                data={menus ?? []}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-semibold text-emerald-800">
                  Upcoming Menus
                </CardTitle>
                <LoadingButton
                  variant="outline"
                  size="sm"
                  loading={isUpcomingRefetching}
                  onClick={() => refetchUpcoming()}
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
                </LoadingButton>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                refetch={refetchUpcoming}
                columns={columns}
                data={upcomingMenus ?? []}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg font-semibold text-emerald-800">
                  Previous Menus
                </CardTitle>
                <LoadingButton
                  variant="outline"
                  size="sm"
                  onClick={() => refetchPast()}
                  loading={isPastRefetching}
                  className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
                </LoadingButton>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                refetch={refetchPast}
                columns={columns}
                data={pastMenus ?? []}
                columnVisibility={{ updated_at: false }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

"use client";

import { columns } from "./columns";
import { useMutation, useQueries } from "@tanstack/react-query";
import client from "@/lib/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTrigger,
  DialogTitle,
} from "@/components/ui/dialog";
import { z } from "zod";
import AutoForm, { AutoFormSubmit } from "@/components/ui/auto-form";
import { useCallback, useState } from "react";
import { DependencyType } from "@/components/ui/auto-form/types";
import { useToast } from "@/hooks/use-toast";
import { DataTable } from "@/components/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, RefreshCcw, Search, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingButton } from "@/components/ui/loading-button";

function findUserByName(
  items: {
    id: string;
    name: string;
  }[],
  name: string
): string | undefined {
  return items?.find((item) => item.name === name)?.id;
}

export default function UsersPage() {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const [
    {
      data: users,
      refetch,
      isRefetching,
      isLoading: isLoadingUsers,
      isError: isErrorUsers,
    },
    { data: roles, isLoading: isLoadingRoles, isError: isErrorRoles },
    { data: kitchens, isLoading: isLoadingKitchens, isError: isErrorKitchens },
  ] = useQueries({
    queries: [
      {
        queryKey: ["users"],
        queryFn: async () => {
          const { data } = await client.get("user");
          return data;
        },
      },
      {
        queryKey: ["roles"],
        queryFn: async () => {
          const { data } = await client.get("user/roles");
          return data;
        },
        refetchInterval: false,
      },
      {
        queryKey: ["kitchens"],
        queryFn: async () => {
          const { data } = await client.get("user/kitchens");
          return data;
        },
        refetchInterval: false,
      },
    ],
  });

  const { mutate: createUser, isPending: isCreating } = useMutation({
    mutationFn: async (values: any) => {
      const { data } = await client.post("user", {
        ...values,
        roleId: findUserByName(roles, values.role),
        kitchenId: findUserByName(kitchens, values.kitchen),
      });
      return data;
    },
    onSuccess: () => {
      refetch();
      toast({
        title: "User created successfully",
        className: "bg-green-700 text-white",
        // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
      });
      setOpen(false);
    },
    // onError: (error) => {
    //   toast({
    //     title: "Failed to create user",
    //     description: "Please check the form and try again",
    //     variant: "destructive",
    //   });
    // },
  });

  function onSubmit(values: any) {
    createUser(values);
  }

  const createUserSchema = useCallback(
    () =>
      z.object({
        name: z.string().min(3, "Name must be at least 3 characters long"),
        email: z.string().email("Invalid email address"),
        phone: z
          .string()
          .min(10, "Phone number must be at least 10 characters long")
          .max(10, "Phone number must be 10 digits"),
        password: z
          .string()
          .min(8, "Password must be at least 8 characters long"),
        role: z.enum(
          roles == undefined
            ? [""]
            : roles?.map((role: { name: string }) => role.name)
        ),
        kitchen: z
          .enum(
            kitchens == undefined
              ? [""]
              : kitchens?.map((kitchen: { name: string }) => kitchen.name)
          )
          .optional(),
        userType: z.enum(["Jains", "Dasas", "Staff"]).optional(),
      }),
    [kitchens, roles]
  );

  const isLoading = isLoadingUsers || isLoadingRoles || isLoadingKitchens;
  const isError = isErrorUsers || isErrorRoles || isErrorKitchens;

  const filteredUsers =
    searchTerm && users
      ? users.filter(
          (user: any) =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.phone && user.phone.includes(searchTerm)) ||
            (user.role &&
              user.role.name.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      : users;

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
                <p className="text-emerald-800">Loading user data...</p>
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
          Manage Users
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Add, edit, and manage user accounts
        </p>

        <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
          <p className="text-red-700 font-medium mb-2">
            Failed to load user data
          </p>
          <p className="text-sm text-red-600 mb-4">
            There was an error retrieving the user information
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
          <h1 className="text-2xl font-bold text-emerald-800">Manage Users</h1>
          <p className="text-sm text-gray-500 mt-1">
            Add, edit, and manage user accounts
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#031274] hover:bg-emerald-700 text-white">
              <Plus className="mr-2 h-4 w-4" /> Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-emerald-800">
                Add New User
              </DialogTitle>
            </DialogHeader>
            <AutoForm
              fieldConfig={{
                role: {
                  description: "Select the user's role in the system",
                },
                kitchen: {
                  description: "Required for users with Cook role",
                },
                userType: {
                  label: "User Type",
                  description: "Required for users with User role",
                },
                password: {
                  inputProps: {
                    type: "password",
                  },
                },
              }}
              dependencies={[
                {
                  sourceField: "role",
                  targetField: "kitchen",
                  type: DependencyType.HIDES,
                  when: (sourceFieldValue) => {
                    return sourceFieldValue !== "Cook";
                  },
                },
                {
                  sourceField: "role",
                  targetField: "userType",
                  type: DependencyType.HIDES,
                  when: (sourceFieldValue) => {
                    return sourceFieldValue !== "User";
                  },
                },
              ]}
              onSubmit={onSubmit}
              formSchema={createUserSchema()}
              className="space-y-4"
            >
              <AutoFormSubmit className="w-full bg-[#031274] hover:bg-emerald-700 text-white">
                {isCreating ? "Creating..." : "Add User"}
              </AutoFormSubmit>
            </AutoForm>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-emerald-50 border-b border-gray-200 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-emerald-800 flex items-center">
              <Users className="mr-2 h-5 w-5 text-emerald-600" />
              User Accounts
            </CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users..."
                  className="pl-9 max-w-xs h-9 border-gray-200 focus:ring-emerald-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <LoadingButton
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                loading={isRefetching}
                className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
              </LoadingButton>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredUsers && filteredUsers.length > 0 ? (
            <DataTable
              refetch={refetch}
              columns={columns}
              data={filteredUsers}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm
                  ? `No users matching "${searchTerm}" found`
                  : "No users found in the system"}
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

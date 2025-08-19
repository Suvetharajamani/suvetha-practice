"use client";

import AutoForm, { AutoFormSubmit } from "@/components/ui/auto-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Edit, Key, User } from "lucide-react";
import { useCallback, useState } from "react";
import { z } from "zod";

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-emerald-50 hover:text-emerald-800"
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="font-medium flex items-center">
          <User className="mr-2 h-4 w-4 text-emerald-600" />
          {row.getValue("name")}
        </div>
      );
    },
  },
  {
    accessorKey: "email",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-emerald-50 hover:text-emerald-800"
        >
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <div>{row.getValue("email")}</div>;
    },
  },
  {
    accessorKey: "phone",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-emerald-50 hover:text-emerald-800"
        >
          Phone
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <div>{row.getValue("phone") || "N/A"}</div>;
    },
  },
  {
    accessorKey: "role",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-emerald-50 hover:text-emerald-800"
        >
          Role
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const role = row.getValue("role") as { name: string };

      let badgeClass = "bg-gray-100 text-gray-800 border-gray-200";

      switch (role?.name) {
        case "Admin":
          badgeClass = "bg-purple-100 text-purple-800 border-purple-200";
          break;
        case "Cook":
          badgeClass = "bg-orange-100 text-orange-800 border-orange-200";
          break;
        case "User":
          badgeClass = "bg-blue-100 text-blue-800 border-blue-200";
          break;
        case "Manager":
          badgeClass = "bg-emerald-100 text-emerald-800 border-emerald-200";
          break;
      }

      return <Badge className={badgeClass}>{role?.name || "Unknown"}</Badge>;
    },
  },
  {
    accessorKey: "userType",
    header: "User Type",
  },
  {
    accessorKey: "info",
    header: "Info",
    cell: ({ row }) => {
      const userType = row.getValue("userType");

      const kitchen = row.original.kitchen;
      if (!userType && !kitchen) {
        return <span className="text-gray-500">N/A</span>;
      }

      return userType ? (
        <Badge className="bg-amber-100 text-amber-800 border-amber-200">
          {userType as string}
        </Badge>
      ) : (
        kitchen && (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
            {kitchen.name}
          </Badge>
        )
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row, table }) => {
      const user = row.original;
      const [open, setOpen] = useState(false);
      const [passwordOpen, setPasswordOpen] = useState(false);
      const [password, setPassword] = useState("");
      const queryClient = useQueryClient();
      const { toast } = useToast();

      const { data: userData } = useQuery({
        queryKey: ["user", user.id],
        queryFn: async () => {
          const { data } = await client.get(`user/${user.id}`);
          return data;
        },
        enabled: open,
        refetchInterval: false,
      });

      const processedUserData = userData
        ? {
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
          }
        : null;

      const [update, setUpdate] = useState(false);

      const updateUserSchema = useCallback(
        () =>
          z.object({
            name: z.string().min(3, "Name must be at least 3 characters long"),
            email: z.string().email("Invalid email address"),
            phone: z
              .string()
              .min(10, "Phone number must be at least 10 characters long")
              .max(10, "Phone number must be 10 characters"),
          }),
        []
      );

      const { mutate: updateUserProfile, isPending: isUpdating } = useMutation({
        mutationFn: async (update: any) => {
          return client.patch(`user/${user.id}`, update);
        },
        onSuccess: () => {
          toast({
            title: "User updated successfully",
            className: "bg-green-700 text-white",
            // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
          });
          setOpen(false);
          queryClient.invalidateQueries({ queryKey: ["users"] });
          // @ts-ignore
          table.options.meta.refetch();
        },
        // onError: () => {
        //   toast({
        //     title: "Failed to update user",
        //     description: "Please check the data and try again",
        //     variant: "destructive",
        //   });
        // },
      });

      const { mutate: updatePassword, isPending: isUpdatingPassword } =
        useMutation({
          mutationFn: async (data: { password: string }) => {
            return client.patch(`user/${user.id}/pwd`, data);
          },
          onSuccess: () => {
            toast({
              title: "Password updated successfully",
              // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
              className: "bg-green-700 text-white",
            });
            setPassword("");
            setPasswordOpen(false);
          },
          onError: () => {
            // toast({
            //   title: "Failed to update password",
            //   description: "Please try again or contact support",
            //   variant: "destructive",
            // });
          },
        });

      const { mutate: deleteUser, isPending: isDeleting } = useMutation({
        mutationFn: async () => {
          return client.delete(`user/${user.id}`);
        },
        onSuccess: () => {
          toast({
            title: "User deleted successfully",
            className: "bg-green-700 text-white",
            // className: "bg-emerald-50 border-emerald-200 text-emerald-800",
          });
          queryClient.invalidateQueries({ queryKey: ["users"] });
        },
        onError: () => {
          // toast({
          //   title: "Failed to delete user",
          //   description:
          //     "This user may have associated data or you don't have permission",
          //   variant: "destructive",
          // });
        },
      });

      return (
        <div className="flex items-center gap-2 justify-center">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className="border-gray-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle className="text-emerald-800">Edit User</SheetTitle>
              </SheetHeader>
              {processedUserData && (
                <AutoForm
                  formSchema={updateUserSchema()}
                  values={processedUserData}
                  onValuesChange={() => setUpdate(true)}
                  onSubmit={(values) => updateUserProfile(values)}
                  className="mt-4 space-y-4"
                >
                  <AutoFormSubmit
                    disabled={!update || isUpdating}
                    className="w-full bg-[#031274] hover:bg-emerald-700 text-white"
                  >
                    {isUpdating ? "Updating..." : "Update User"}
                  </AutoFormSubmit>
                </AutoForm>
              )}
            </SheetContent>
          </Sheet>

          <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
            <DialogTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className="border-gray-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800"
              >
                <Key className="h-4 w-4" />
                <span className="sr-only">Change Password</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-blue-800">
                  Update Password
                </DialogTitle>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePassword({ password });
                }}
                className="space-y-4 pt-2"
              >
                <Input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-gray-200 focus:ring-blue-500"
                />
                <Button
                  type="submit"
                  disabled={password.length < 8 || isUpdatingPassword}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {isUpdatingPassword ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      );
    },
  },
];

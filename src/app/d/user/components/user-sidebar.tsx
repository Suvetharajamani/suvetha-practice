"use client";

import { useMutation } from "@tanstack/react-query";
import {
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

import { logoutFromServer } from "@/app/logout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import client from "@/lib/client";

const data = {
  navMain: [
    {
      title: "",
      url: "",
      items: [
        {
          title: "Dashboard",
          url: "/d/user/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "Manage Orders",
      url: "#",
      items: [
        {
          title: "Place new order",
          url: "/d/user/dashboard/orders/new",
          icon: ShoppingCart,
        },
        {
          title: "View order status",
          url: "/d/user/dashboard/orders/current",
          icon: ClipboardList,
        },
        {
          title: "Previous Orders",
          url: "/d/user/dashboard/orders/history",
          icon: History,
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { mutate: logout } = useMutation({
    mutationFn: async () => {
      const { data } = await client.post("auth/logout");
      return data;
    },
    onSuccess: () => {
      router.push("/");
      logoutFromServer();
    },
  });

  return (
    <Sidebar className=" bg-[#272f6f] text-white" {...props}>
      <SidebarHeader className="p-4 bg-white">
        <img src="/ekam.png" alt="EKAM Logo" className="mx-auto" />
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {data.navMain.map((section) => (
          <SidebarGroup key={section.title} className="mb-4">
            {section.title && (
              <SidebarGroupLabel className="text-indigo-300 text-xs font-medium px-3 mb-1 uppercase tracking-wider">
                {section.title}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={`${
                        pathname === item.url
                          ? "bg-indigo-800 text-white font-medium border-l-2 border-yellow-400"
                          : "hover:bg-indigo-800 hover:text-white"
                      }`}
                    >
                      <Link
                        href={item.url}
                        onClick={() => setOpenMobile(false)}
                      >
                        {item.icon && (
                          <item.icon
                            className={`h-4 w-4 mr-2 ${
                              pathname === item.url
                                ? "text-yellow-400"
                                : "text-indigo-200"
                            }`}
                          />
                        )}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="mt-auto border-t border-indigo-900 p-4">
        <SidebarMenu>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <SidebarMenuItem>
                <SidebarMenuButton className="text-yellow-400 hover:bg-indigo-800 hover:text-yellow-300">
                  <LogOut className="h-4 w-4 mr-2" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Are you sure you want to logout?</DialogTitle>
              </DialogHeader>
              <div className="flex items-center justify-end gap-5 mt-4">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  onClick={() => logout()}
                >
                  Logout
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

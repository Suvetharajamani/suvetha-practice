"use client";

import { useMutation } from "@tanstack/react-query";
import {
  BookCheck,
  Columns2,
  LayoutDashboard,
  ListOrderedIcon,
  LogOut,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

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

export function CookSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const [open, setOpen] = useState(false);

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

  // Menu categories
  const menuItems = [
    {
      title: "Dashboard",
      url: "/d/cook/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Pending Orders",
      url: "/d/cook/orders",
      icon: ListOrderedIcon,
    },
    {
      title: "Accepted Orders",
      url: "/d/cook/accepted-orders",
      icon: ListOrderedIcon,
    },
    {
      title: "Inventory",
      url: "/d/cook/inventory",
      icon: ShoppingCart,
    },
    {
      title: "Transfers",
      url: "/d/cook/transfers",
      icon: Columns2,
    },
    {
      title: "Logs",
      url: "/d/cook/logs",
      icon: BookCheck,
    },
  ];

  return (
    <Sidebar className="bg-[#272f6f] text-white">
      <SidebarHeader className="p-4 bg-white">
        <img src="/ekam.png" alt="Ekam Logo" className="h- mx-auto" />
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        <SidebarGroup className="mb-4">
          <SidebarGroupLabel className="text-indigo-300 text-xs font-medium px-3 mb-1 uppercase tracking-wider">
            Kitchen Management
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={`${
                      pathname === item.url
                        ? "bg-indigo-800 text-white font-medium border-l-2 border-yellow-400"
                        : "hover:bg-indigo-800 hover:text-white"
                    }`}
                  >
                    <Link href={item.url} onClick={() => setOpenMobile(false)}>
                      <item.icon
                        className={`h-4 w-4 mr-2 ${
                          pathname === item.url
                            ? "text-yellow-400"
                            : "text-indigo-200"
                        }`}
                      />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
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

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  BookCheck,
  ChefHat,
  FileIcon,
  LayoutDashboard,
  LogOut,
  MenuIcon,
  Package,
  PersonStanding,
  ShoppingCart,
  Table2Icon,
  User,
} from "lucide-react";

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
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import client from "@/lib/client";
import { logoutFromServer } from "@/app/logout";

export function AdminSidebar() {
  const sidebar = useSidebar();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeItem, setActiveItem] = useState("/d/admin/dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useEffect(() => {
    if (pathname) {
      setActiveItem(pathname);
    }
  }, [pathname]);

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

  const menuCategories = [
    {
      label: "Overview",
      items: [
        {
          title: "Dashboard",
          url: "/d/admin/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      label: "Orders",
      items: [
        {
          title: "Pending Orders",
          url: "/d/admin/orders",
          icon: Package,
        },
        {
          title: "Current Orders",
          url: "/d/admin/orders/current",
          icon: Package,
        },
      ],
    },
    {
      label: "Inventory",
      items: [
        {
          title: "Menu Items",
          url: "/d/admin/menu",
          icon: MenuIcon,
        },
        {
          title: "Inventory",
          url: "/d/admin/inventory",
          icon: ShoppingCart,
        },
        {
          title: "Transfer History",
          url: "/d/admin/kitchen-transfers",
          icon: FileIcon,
        },
      ],
    },
    {
      label: "Management",
      items: [
        {
          title: "Kitchens",
          url: "/d/admin/kitchens",
          icon: ChefHat,
        },
        {
          title: "Category & Food Items",
          url: "/d/admin/category-food-items",
          icon: ChefHat,
        },
        {
          title: "Vendors",
          url: "/d/admin/vendors",
          icon: PersonStanding,
        },
        {
          title: "Users",
          url: "/d/admin/users",
          icon: User,
        },
        {
          title: "Logs",
          url: "/d/admin/logs",
          icon: BookCheck,
        },
      ],
    },
    {
      label: "Reports",
      items: [
        {
          title: "Inward Outward",
          url: "/d/admin/reports/inward-outward",
          icon: Table2Icon,
        },
        {
          title: "Food Usage",
          url: "/d/admin/reports/food-usage",
          icon: Table2Icon,
        },
      ],
    },
  ];

  return (
    <Sidebar className="bg-[#272f6f] text-white">
      <SidebarHeader className="p-4 bg-white">
        <img src="/ekam.png" alt="Ekam Logo" className="h- mx-auto" />
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {menuCategories.map((category, index) => (
          <SidebarGroup key={category.label} className="mb-4">
            <SidebarGroupLabel className="text-indigo-300 text-xs font-medium px-3 mb-1 uppercase tracking-wider">
              {category.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {category.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={`${
                        activeItem === item.url
                          ? "bg-indigo-800 text-white font-medium border-l-2 border-yellow-400"
                          : "hover:bg-indigo-800 hover:text-white"
                      }`}
                      onClick={() => {
                        setActiveItem(item.url);
                        sidebar.setOpenMobile(false);
                      }}
                    >
                      <Link href={item.url} className="flex items-center">
                        <item.icon
                          className={`h-4 w-4 mr-2 ${
                            activeItem === item.url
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
            {index < menuCategories.length - 1 && (
              <SidebarSeparator className="my-2 bg-indigo-800" />
            )}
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

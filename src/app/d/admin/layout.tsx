import Link from "next/link";
import React from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "./components/sidebar";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AdminSidebar></AdminSidebar>
      <main className="w-full min-h-screen items-start justify-between flex flex-col">
        <div className="w-full ">
          <SidebarTrigger />
          <div className="w-full">{children}</div>
        </div>
        <p className="flex items-center gap-5 justify-center justify-self-end w-full text-sm text-center bg-[#f5f6fa] py-2 font-medium text-gray-700 ">
          Powered by <img src="/logo.png" className="w-32 aspect-auto" alt="" />
        </p>
      </main>
    </SidebarProvider>
  );
}

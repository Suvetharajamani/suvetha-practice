"use client";

import { useQuery } from "@tanstack/react-query";
import client from "@/lib/client";
import { Skeleton } from "@/components/ui/skeleton";

export function WelcomeMessage() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const { data } = await client.get("/auth/me");
      return data;
    },
  });

  if (isLoading) {
    return <Skeleton className="h-6 w-48 mt-2" />;
  }

  return (
    <p className="text-lg text-emerald-600 mt-1">
      Welcome back to {user?.kitchen.name},{" "}
      <span className="font-medium capitalize">{user?.name || "Chef"}</span>
    </p>
  );
}

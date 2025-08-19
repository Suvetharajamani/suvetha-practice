"use client";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@radix-ui/react-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export default function RootProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const { toast } = useToast();
  const qc = new QueryClient({
    defaultOptions: {
      mutations: {
        onError(error, variables, context) {
          toast({
            title: "❕ Uh oh! Something went wrong.",
            // @ts-expect-error error is not typed
            description: error.response.data.message ?? "Something went wrong",
            variant: "destructive",
            duration: 800,
          });
        },
      },
    },
  });

  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

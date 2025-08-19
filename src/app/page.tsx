"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import client from "@/lib/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckCircle2, EyeIcon, EyeOff, ShoppingBag } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(4, {
    message: "Password must be at least 4 characters.",
  }),
});

type FormType = z.infer<typeof loginSchema>;

export default function Home() {
  const router = useRouter();
  const [verified, setVerified] = useState(false);
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const { mutate: checkEmail } = useMutation({
    mutationFn: async () => {
      setIsCheckingEmail(true);
      await client.get(`user/check/${form.getValues("email")}`);
    },
    onSuccess: () => {
      setVerified(true);
      setIsCheckingEmail(false);
    },
    onError: () => {
      toast({
        title: "Email not found",
        description: "Please check your email address and try again",
        variant: "destructive",
      });
      setIsCheckingEmail(false);
    },
  });

  const { mutate: login } = useMutation({
    mutationFn: async () => {
      setIsLoggingIn(true);
      await client.post(`auth/login`, {
        email: form.getValues("email"),
        password: form.getValues("password"),
      });
    },
    onSuccess: () => {
      toast({
        title: "Login successful 👍",
        duration: 800,
        className: "bg-green-700 text-white",
        // className: "bg-emerald-500 text-white",
      });
      router.refresh();
    },
    onError: () => {
      toast({
        title: "Login failed",
        description: "Incorrect password. Please try again.",
        variant: "destructive",
      });
      setIsLoggingIn(false);
    },
  });

  const form = useForm<FormType>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  });

  function onSubmit(values: FormType) {
    login();
  }

  return (
    <div className="flex px-5 items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-4xl mx-auto shadow-lg rounded-lg overflow-hidden bg-white">
        <div className="grid lg:grid-cols-2">
          <div className="p-10 row-start-2 lg:row-start-1">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800">Sign in</h2>
              <p className="text-gray-600">to access Food Admin</p>
            </div>

            <Form {...form}>
              <form
                className="space-y-4"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type="email"
                              placeholder="Email address"
                              className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-md"
                              disabled={verified}
                              {...field}
                            />
                            {verified && (
                              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage className="text-red-500 text-sm" />
                      </FormItem>
                    )}
                  />

                  {!verified ? (
                    <Button
                      className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-md"
                      type="button"
                      onClick={() => checkEmail()}
                      disabled={
                        !form.getFieldState("email").isDirty || isCheckingEmail
                      }
                    >
                      {isCheckingEmail ? "Checking..." : "Next"}
                    </Button>
                  ) : (
                    <>
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  className="h-12 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-md pr-10"
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Password"
                                  {...field}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-emerald-600"
                                >
                                  {showPassword ? (
                                    <EyeOff className="h-5 w-5" />
                                  ) : (
                                    <EyeIcon className="h-5 w-5" />
                                  )}
                                </button>
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500 text-sm" />
                          </FormItem>
                        )}
                      />

                      <Button
                        className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-md"
                        type="submit"
                        disabled={!form.formState.isValid || isLoggingIn}
                      >
                        {isLoggingIn ? "Signing in..." : "Sign in"}
                      </Button>
                    </>
                  )}
                </div>
              </form>
            </Form>
          </div>

          <div className="bg-emerald-50 flex flex-col items-center justify-center p-10">
            <div className="w-full max-w-xs">
              <img
                src="/ekam.png"
                alt="Food Admin Illustration"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 w-full text-center text-xs text-gray-500">
        <p className="flex items-center gap-5 justify-center justify-self-end w-full text-sm text-center bg-[#f5f6fa] py-2 font-medium text-gray-700 ">
          Powered by <img src="/logo.png" className="w-32 aspect-auto" alt="" />
        </p>
      </div>
    </div>
  );
}

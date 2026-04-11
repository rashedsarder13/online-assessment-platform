"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuthStore } from "@/lib/store";
import { apiPost, getApiErrorMessage } from "@/lib/api-client";
import type { UserRole } from "@/lib/types";
import { Spinner } from "@/components/ui/spinner";
import { Eye, EyeOff } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import Image from "next/image";

// Schema declared at module scope — hoisted const binding (TDZ applies)
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  role: UserRole;
}

export function LoginForm({ role }: LoginFormProps) {
  const router = useRouter();
  const { login } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Closure: onSubmit captures login, router, role from outer scope
  const onSubmit = useCallback(
    async function handleSubmit(data: LoginFormValues) {
      setIsLoading(true);
      setError(null);

      try {
        const user = await apiPost<{
          id: string;
          email: string;
          name: string;
          role: UserRole;
        }>("/api/auth/login", data);

        if (user.role !== role) {
          setError(
            `This account is not authorized for the ${role} panel. Please use the correct login page.`
          );
          return;
        }

        login(user);
        router.push(`/${role}/dashboard`);
      } catch (err) {
        setError(
          getApiErrorMessage(err, "An unexpected error occurred. Please try again.")
        );
      } finally {
        setIsLoading(false);
      }
    },
    [login, role, router]
  );

  // Closure: toggles password visibility using prior state
  const togglePasswordVisibility = useCallback(function togglePassword() {
    setShowPassword(function flipVisibility(prev) {
      return !prev;
    });
  }, []);

  const isEmployer = role === "employer";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Login header bar */}
      <header className="bg-white text-foreground border-b px-4 md:px-8">
        <div className="container flex h-14 items-center justify-between">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/logo-and-icons/header-logo.png"
              alt="AKIJ RESOURCE"
              width={130}
              height={36}
              className="h-8 w-auto"
              priority
            />
          </Link>
          <span className="text-sm font-medium text-foreground">Akij Resource</span>
          <div className="w-24" />
        </div>
      </header>

      {/* Main login area */}
      <main className="flex-1 flex items-center justify-center bg-muted/40 px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <h1 className="text-2xl font-bold text-center text-foreground">
            Sign In
          </h1>

          <div className="bg-card rounded-lg border p-6 md:p-8 shadow-sm">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {isEmployer ? "Email/ User ID" : "Email"}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder={
                            isEmployer
                              ? "Enter your email/User ID"
                              : "Your primary email address"
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className="pr-10"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="text-right">
                  <button
                    type="button"
                    className="text-sm text-foreground hover:text-primary transition-colors"
                  >
                    Forget Password?
                  </button>
                </div>

                {error && (
                  <div className="text-sm text-destructive text-center">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2" />
                      Signing in...
                    </>
                  ) : isEmployer ? (
                    "Sign In"
                  ) : (
                    "Submit"
                  )}
                </Button>
              </form>
            </Form>
            <div className="mt-4 text-center text-xs text-muted-foreground">
              <p>Demo: {isEmployer ? "employer" : "candidate"}@akijibos.com / password123</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

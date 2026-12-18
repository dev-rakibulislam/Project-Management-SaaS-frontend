
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeClosed,
  ArrowRight,
  Layers3,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";

import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import { useLogin } from "@/hooks";
import { userLoginSchema } from "@/validation";
import siteDetails from "@/config/publicSiteData";
import { Loading } from "../ui/loading";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: login, isPending: loginPending } = useLogin();

  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get("callbackUrl");

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },

    validators: {
      onSubmit: userLoginSchema,
    },

    onSubmit: ({ value }) => {
      login(value, {
        onSuccess: async (result) => {
          toast.success(result.message || "Login successful", {
            description: "Welcome back!",
          });

          await queryClient.refetchQueries({
            queryKey: ["user"],
          });

          const redirectTo =
            callbackUrl?.startsWith("/") &&
            !callbackUrl.startsWith("//") &&
            !callbackUrl.includes("\\")
              ? callbackUrl
              : "/dashboard";

          router.replace(redirectTo);
        },

        onError: (error: any) => {
          const message =
            error.data?.message ??
            error.response?._data?.message ??
            error.message ??
            "Something went wrong";

          toast.error("Login failed", {
            description: message,
          });
        },
      });
    },
  });

  return (
    <div
      className={cn("mx-auto w-full max-w-5xl", className)}
      {...props}
    >
      <div className="grid overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-2">

        {/* Login Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          {loginPending ? (
            <Loading />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit();
              }}
            >
              <FieldGroup>

                {/* Brand */}
                <Link
                  href="/"
                  className="mb-10 inline-flex w-fit items-center gap-2"
                >
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Layers3 className="size-5" />
                  </div>

                  <span className="text-lg font-semibold tracking-tight">
                    {siteDetails.name}
                  </span>
                </Link>

                {/* Heading */}
                <div className="space-y-2">
                  <h1 className="text-3xl font-semibold tracking-tight">
                    Welcome back
                  </h1>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Sign in to access your organizations, projects,
                    and workspace.
                  </p>
                </div>

                {/* Email */}
                <form.Field name="email">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched &&
                      !field.state.meta.isValid;

                    return (
                      <Field>
                        <FieldLabel htmlFor={field.name}>
                          Email address
                        </FieldLabel>

                        <Input
                          id={field.name}
                          name={field.name}
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(e.target.value)
                          }
                          aria-invalid={isInvalid}
                          className="h-11"
                        />

                        {isInvalid && (
                          <FieldError
                            errors={field.state.meta.errors}
                          />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>

                {/* Password */}
                <form.Field name="password">
                  {(field) => {
                    const isInvalid =
                      field.state.meta.isTouched &&
                      !field.state.meta.isValid;

                    return (
                      <Field>
                        <FieldLabel htmlFor={field.name}>
                          Password
                        </FieldLabel>

                        <div className="relative">
                          <Input
                            id={field.name}
                            name={field.name}
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(e.target.value)
                            }
                            aria-invalid={isInvalid}
                            className="h-11 pr-11"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((prev) => !prev)
                            }
                            aria-label={
                              showPassword
                                ? "Hide password"
                                : "Show password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {showPassword ? (
                              <EyeClosed className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>

                        {isInvalid && (
                          <FieldError
                            errors={field.state.meta.errors}
                          />
                        )}
                      </Field>
                    );
                  }}
                </form.Field>

                {/* Sign In */}
                <Button
                  type="submit"
                  disabled={loginPending}
                  className="mt-2 h-11 w-full"
                >
                  Sign in
                  <ArrowRight className="ml-2 size-4" />
                </Button>

                {/* Demo Accounts */}
                <div className="space-y-3 pt-3">
                  <div className="relative flex items-center">
                    <div className="flex-1 border-t" />
                    <span className="px-3 text-xs text-muted-foreground">
                      OR TRY A DEMO ACCOUNT
                    </span>
                    <div className="flex-1 border-t" />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {["Admin", "Manager", "Member"].map((role) => (
                      <Button
                        key={role}
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={loginPending}
                        onClick={() => {
                          // Add demo credentials here later
                        }}
                      >
                        {role}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Register */}
                <FieldDescription className="pt-3 text-center">
                  Don't have an account?{" "}
                  <Link
                    href="/register"
                    className="font-medium text-primary hover:underline"
                  >
                    Create an account
                  </Link>
                </FieldDescription>

              </FieldGroup>
            </form>
          )}
        </div>

        {/* Right Visual Section */}
        <div className="relative hidden min-h-[580px] overflow-hidden bg-muted p-10 md:flex md:flex-col md:justify-between">

          {/* Background Decoration */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -right-24 -top-24 size-80 rounded-full border border-foreground/10" />
            <div className="absolute -right-12 -top-12 size-56 rounded-full border border-foreground/10" />
            <div className="absolute -bottom-32 -left-20 size-96 rounded-full border border-foreground/10" />
          </div>

          {/* Brand */}
          <div className="relative z-10 flex items-center gap-2 text-sm font-medium">
            <Layers3 className="size-5" />
            {siteDetails.name}
          </div>

          {/* Workspace Preview */}
          <div className="relative z-10 space-y-6">
            <div className="rounded-xl border bg-background/90 p-5 shadow-sm backdrop-blur">
              <div className="mb-5 flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded bg-muted" />
                  <div className="h-5 w-40 rounded bg-muted" />
                </div>

                <div className="size-9 rounded-lg bg-primary/10" />
              </div>

              <div className="space-y-3">
                {[
                  "Organization setup",
                  "Website redesign",
                  "Product development",
                ].map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="size-3 rounded-full bg-primary/60" />
                      <span className="text-xs font-medium">
                        {item}
                      </span>
                    </div>

                    <span className="text-xs text-muted-foreground">
                      {["Done", "Active", "Pending"][index]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-semibold tracking-tight">
                Everything your team needs, in one workspace.
              </h2>

              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Organize your teams, manage projects, track sprints,
                and keep your work moving forward.
              </p>
            </div>
          </div>

          <p className="relative z-10 text-xs text-muted-foreground">
            Organize better. Work smarter.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center">
        <p className="text-xs text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link
            href="/terms"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

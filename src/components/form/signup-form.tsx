"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeClosed } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { getMe } from "@/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useRegister } from "@/hooks";
import { setAuthToken } from "@/lib/apiClient";
import { userRegisterSchema } from "@/validation";

type ApiError = {
  data?: { message?: string };
  response?: { _data?: { message?: string } };
  message?: string;
};

function getErrorMessage(error: unknown, fallback: string) {
  const err = error as ApiError;
  return (
    err?.data?.message ??
    err?.response?._data?.message ??
    err?.message ??
    fallback
  );
}

function extractAccessToken(result: unknown) {
  const r = result as Record<string, unknown>;
  const data = r?.data as Record<string, unknown> | undefined;
  const tokens = data?.tokens as Record<string, unknown> | undefined;
  return (
    (data?.accessToken as string | undefined) ??
    (data?.token as string | undefined) ??
    (tokens?.accessToken as string | undefined) ??
    (r?.accessToken as string | undefined) ??
    (r?.token as string | undefined) ??
    null
  );
}

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<typeof Card>) {
  const [showPassword, setShowPassword] = useState(false);
  const { mutateAsync: register, isPending: registerPending } = useRegister();
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
    validators: {
      onSubmit: userRegisterSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const result = await register({
          name: value.name,
          email: value.email,
          password: value.password,
        });

        const token = extractAccessToken(result);
        if (typeof token === "string" && token) {
          setAuthToken(token);
        }

        try {
          const me = await getMe();
          queryClient.setQueryData(["user"], me);
        } catch {
          const r = result as Record<string, unknown>;
          const data = r?.data as Record<string, unknown> | undefined;
          const seededUser = data?.user ?? r?.user ?? null;
          if (seededUser) {
            queryClient.setQueryData(["user"], {
              ...(typeof data === "object" && data ? data : {}),
              data: seededUser,
            });
          } else {
            await queryClient.invalidateQueries({ queryKey: ["user"] });
          }
        }

        toast.success(result?.message ?? "Account created successfully.");
        router.replace("/dashboard");
      } catch (error) {
        toast.error("Registration failed", {
          description: getErrorMessage(error, "Could not create your account."),
        });
      }
    },
  });

  return (
    <Card
      className={`w-full border-border/70 shadow-sm ${className ?? ""}`}
      {...props}
    >
      <CardHeader className="space-y-3 pb-7">
        <div className="flex size-11 items-center justify-center rounded-xl border bg-muted/50">
          <span className="text-lg font-semibold tracking-tight">+</span>
        </div>

        <div className="space-y-2">
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Create your account
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            Get started by creating your account. It only takes a minute.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-5">
            <form.Field name="name">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      placeholder="John Doe"
                      autoComplete="name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      aria-invalid={isInvalid}
                      className="h-11 bg-background"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="email">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Email address</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      aria-invalid={isInvalid}
                      className="h-11 bg-background"
                    />
                    {isInvalid ? (
                      <FieldError errors={field.state.meta.errors} />
                    ) : (
                      <FieldDescription>
                        We&apos;ll use this email for account-related updates.
                      </FieldDescription>
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <div className="relative">
                      <Input
                        id={field.name}
                        name={field.name}
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        className="h-11 bg-background pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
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
                    {isInvalid ? (
                      <FieldError errors={field.state.meta.errors} />
                    ) : (
                      <FieldDescription>
                        Use at least 6 characters.
                      </FieldDescription>
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <Field className="gap-3 pt-2">
              <Button
                type="submit"
                disabled={registerPending}
                className="h-11 w-full"
              >
                {registerPending ? (
                  <>
                    <Spinner />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>

              <FieldDescription className="text-center">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Sign in
                </Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}


"use client";

import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import siteDetails from "../../config/publicSiteData";
import Link from "next/link";
import { useLogin } from "@/hooks";
import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { userLoginSchema } from "@/validation";
import { useState } from "react";
import { Eye, EyeClosed } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { FormSkeleton } from "../skeleton/login-form";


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
      const loginData = {
        email: value.email,
        password: value.password,
      };

      login(loginData, {
        onSuccess: (result) => {
          toast.success(result.message, {
            description: "Welcome back",
          });

          queryClient.refetchQueries({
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          {loginPending ? (
            <FormSkeleton />
          ) : (
            <form
              className="p-6 md:p-8"
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit();
              }}
            >
              <FieldGroup>
                {/* Header */}
                <div className="flex flex-col items-center gap-2 text-center">
                  <h1 className="text-2xl font-bold">
                    Welcome back
                  </h1>

                  <p className="text-balance text-muted-foreground">
                    <span>Login to your </span>

                    <Link
                      href="/"
                      className="cursor-pointer text-[#007596] hover:underline"
                    >
                      {siteDetails.name}
                    </Link>

                    <span> account</span>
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
                          Email
                        </FieldLabel>

                        <Input
                          id={field.name}
                          type="email"
                          name={field.name}
                          placeholder="m@example.com"
                          autoComplete="email"
                          value={field.state.value}
                          aria-invalid={isInvalid}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(e.target.value)
                          }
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
                      <Field data-invalid={isInvalid}>
                        <FieldLabel htmlFor={field.name}>
                          Password
                        </FieldLabel>

                        <div className="relative">
                          <Input
                            id={field.name}
                            name={field.name}
                            type={showPassword ? "text" : "password"}
                            value={field.state.value}
                            onChange={(e) =>
                              field.handleChange(e.target.value)
                            }
                            onBlur={field.handleBlur}
                            autoComplete="current-password"
                            aria-invalid={isInvalid}
                          />

                          <button
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                            type="button"
                            onClick={() =>
                              setShowPassword((prev) => !prev)
                            }
                            aria-label={
                              showPassword
                                ? "Hide password"
                                : "Show password"
                            }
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

                {/* Submit */}
                <Button disabled={loginPending} type="submit">
                  Submit
                </Button>

                {/* Register Link */}
                <FieldDescription className="text-center">
                  Don&apos;t have an account?{" "}
                  <Link href="/register" className="hover:underline">
                    Sign up
                  </Link>
                </FieldDescription>
              </FieldGroup>
            </form>
          )}

          {/* Image */}
          <div className="hidden items-center justify-center bg-muted md:flex">
            {/* biome-ignore lint/performance/noImgElement: image rendering */}
            <img
              src="/ogimg.jfif"
              alt="FixItNow"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our{" "}
        <a href="/">Terms of Service</a> and{" "}
        <a href="/">Privacy Policy</a>.
      </FieldDescription>
    </div>
  );
}

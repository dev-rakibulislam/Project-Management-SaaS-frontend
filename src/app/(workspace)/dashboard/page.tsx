"use client";

import {
  Building2,
  Check,
  Copy,
  CreditCard,
  FolderKanban,
  ListTodo,
  Timer,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loading } from "@/components/ui/loading";
import { dashboardNavigation } from "@/config/navigation";
import { useGetMe, useMyOrganizations } from "@/hooks";

type UnknownRecord = Record<string, unknown>;

function asArray(value: unknown): UnknownRecord[] {
  if (Array.isArray(value)) return value as UnknownRecord[];
  if (value && typeof value === "object") {
    const obj = value as UnknownRecord;
    for (const key of ["data", "organizations", "items", "result"]) {
      if (Array.isArray(obj[key])) return obj[key] as UnknownRecord[];
    }
  }
  return [];
}

function getOrgName(org: UnknownRecord) {
  return String(org.name ?? org.organizationName ?? "Untitled organization");
}

function getOrgSlug(org: UnknownRecord) {
  const slug = org.slug ?? org.organizationSlug;
  return typeof slug === "string" ? slug : "";
}

function getOrgRole(org: UnknownRecord) {
  const role = org.role ?? org.membershipRole;
  return typeof role === "string" ? role : null;
}

const moduleCards = [
  {
    title: "Organizations",
    href: "/dashboard/organizations",
    icon: Building2,
    note: "Create and manage organizations",
  },
  {
    title: "Members",
    href: "/dashboard/members",
    icon: Users,
    note: "Invite and manage members",
  },
  {
    title: "Projects",
    href: "/dashboard/projects",
    icon: FolderKanban,
    note: "Track organization projects",
  },
  {
    title: "Sprints",
    href: "/dashboard/sprints",
    icon: Timer,
    note: "Plan work into sprints",
  },
  {
    title: "Tasks",
    href: "/dashboard/tasks",
    icon: ListTodo,
    note: "Manage tasks and assignments",
  },
  {
    title: "Payments",
    href: "/dashboard/payments",
    icon: CreditCard,
    note: "Billing and payment history",
  },
];

export default function DashboardPage() {
  const { data: meData } = useGetMe();
  const { data: orgData, isLoading, isError, error } = useMyOrganizations();
  const [copied, setCopied] = useState(false);

  const user = (meData?.data ?? {}) as UnknownRecord;
  const organizations = asArray(orgData?.data ?? orgData);
  const userId = typeof user.id === "string" ? user.id : "";

  const handleCopyUserId = async () => {
    if (!userId) return;
    try {
      await navigator.clipboard.writeText(userId);
      setCopied(true);
      toast.success("User ID copied");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy user ID");
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Welcome back
          {typeof user.name === "string" && user.name ? `, ${user.name}` : ""}
        </h2>
        <p className="text-sm text-foreground/70">
          Manage your organizations, projects, and team work from one place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Organizations</CardDescription>
            <CardTitle className="text-3xl">{organizations.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-foreground/70">
            Organizations you belong to.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Modules</CardDescription>
            <CardTitle className="text-3xl">
              {dashboardNavigation.length - 1}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-foreground/70">
            Workspace modules planned for this app.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Account</CardDescription>
            <CardTitle className="truncate text-base">
              {typeof user.email === "string" ? user.email : "Signed in"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {userId ? (
              <div className="flex items-center gap-2">
                <p className="min-w-0 truncate text-foreground/70">
                  <span>User ID: </span>
                  <span className="font-mono text-xs text-foreground">
                    {userId}
                  </span>
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => void handleCopyUserId()}
                  aria-label="Copy user ID"
                  title="Copy user ID"
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>
            ) : null}
            <p className="text-foreground/70">
              {typeof user.role === "string"
                ? `Role: ${user.role}`
                : "Current signed-in user."}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>My organizations</CardTitle>
            <CardDescription>
              Organizations returned by the backend for your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isError ? (
              <p className="text-sm text-destructive">
                {(error as { data?: { message?: string }; message?: string })
                  ?.data?.message ||
                  (error as { message?: string })?.message ||
                  "Failed to load organizations."}
              </p>
            ) : organizations.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-sm text-red-600">
                No organizations found yet. The Organizations module will handle
                creation.
              </div>
            ) : (
              <ul className="divide-y rounded-lg border">
                {organizations.map((org, index) => {
                  const slug = getOrgSlug(org);
                  const role = getOrgRole(org);
                  return (
                    <li
                      key={String(org.id ?? org._id ?? slug ?? index)}
                      className="flex items-center justify-between gap-4 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {getOrgName(org)}
                        </p>
                        <p className="truncate text-xs ">
                          {slug ? `/${slug}` : "No slug"}
                        </p>
                      </div>
                      {role ? (
                        <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                          {role}
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Modules</CardTitle>
            <CardDescription>Quick access to workspace areas.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {moduleCards.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="mt-0.5 rounded-md bg-muted p-2">
                  <item.icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs ">{item.note}</p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

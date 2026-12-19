"use client";

import { Building2, Check, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CreateOrganizationForm } from "@/components/organizations/create-organization-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganizationId, useMyOrganizations } from "@/hooks";
import { cn } from "@/lib/utils";

function getErrorMessage(error: unknown) {
  const err = error as {
    data?: { message?: string };
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return (
    err?.data?.message ??
    err?.response?._data?.message ??
    err?.message ??
    "Failed to load organizations."
  );
}

const skeletonItems = ["skeleton-1", "skeleton-2", "skeleton-3"];

function OrganizationsListSkeleton() {
  return (
    <div className="space-y-3">
      {skeletonItems.map((id) => (
        <div
          key={id}
          className="flex items-center justify-between gap-4 rounded-lg border p-4"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

export default function OrganizationsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { activeOrganizationId, setActiveOrganizationId } =
    useActiveOrganizationId();
  const { data, isLoading, isError, error, refetch, isFetching } =
    useMyOrganizations();

  const organizations = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">
            Organizations
          </h2>
          <p className="text-sm text-foreground/70">
            Create and manage the organizations you belong to.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          aria-expanded={showCreateForm}
        >
          <Plus />
          New organization
        </Button>
      </div>

      {showCreateForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Create organization</CardTitle>
            <CardDescription>
              Add a new organization to your workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateOrganizationForm
              onSuccess={(organization) => {
                setActiveOrganizationId(organization.id);
                setShowCreateForm(false);
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Your organizations</CardTitle>
          <CardDescription>
            Select an organization to use across workspace modules.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <OrganizationsListSkeleton />
          ) : isError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">
                Could not load organizations
              </p>
              <p className="mt-1 text-sm text-foreground/70">
                {getErrorMessage(error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => void refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Retrying..." : "Try again"}
              </Button>
            </div>
          ) : organizations.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-muted">
                <Building2 className="size-5 text-foreground/70" />
              </div>
              <h3 className="mt-4 text-sm font-medium">No organizations yet</h3>
              <p className="mt-1 text-sm text-foreground/70">
                Create your first organization to get started.
              </p>
              <Button
                type="button"
                className="mt-4"
                onClick={() => setShowCreateForm(true)}
              >
                <Plus />
                Create organization
              </Button>
            </div>
          ) : (
            <ul className="divide-y rounded-lg border">
              {organizations.map((organization) => {
                const isSelected = organization.id === activeOrganizationId;

                return (
                  <li
                    key={organization.id}
                    className={cn(
                      "flex flex-col gap-3 p-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between",
                      isSelected && "bg-muted/40",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveOrganizationId(organization.id)}
                      className="min-w-0 flex-1 text-left"
                      aria-pressed={isSelected}
                    >
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">
                          {organization.name}
                        </p>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            <Check className="size-3" />
                            Selected
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 truncate text-xs text-foreground/70">
                        {organization.slug
                          ? `Slug: ${organization.slug}`
                          : "No slug available"}
                      </p>
                    </button>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant={isSelected ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setActiveOrganizationId(organization.id)}
                      >
                        {isSelected ? "Active" : "Select"}
                      </Button>
                      <Link
                        href={`/dashboard/organizations/${organization.id}`}
                        className="inline-flex h-7 items-center rounded-none border border-border bg-background px-2.5 text-xs font-medium hover:bg-muted hover:text-foreground"
                      >
                        View
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

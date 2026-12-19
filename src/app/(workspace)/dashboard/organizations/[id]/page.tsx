"use client";

import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { EditOrganizationForm } from "@/components/organizations/edit-organization-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrganization, useOrganizationMembers } from "@/hooks";

const MEMBERS_PAGE_LIMIT = 10;

function getErrorMessage(error: unknown, fallback: string) {
  const err = error as {
    data?: { message?: string };
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return (
    err?.data?.message ??
    err?.response?._data?.message ??
    err?.message ??
    fallback
  );
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {["detail-1", "detail-2", "detail-3", "detail-4"].map((id) => (
          <div key={id} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-36" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MembersSkeleton() {
  return (
    <div className="space-y-3">
      {["member-1", "member-2", "member-3"].map((id) => (
        <div key={id} className="grid grid-cols-3 gap-4 rounded-md border p-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function OrganizationDetailsPage() {
  const params = useParams<{ id: string }>();
  const organizationId = typeof params?.id === "string" ? params.id : "";
  const [isEditing, setIsEditing] = useState(false);
  const [membersPage, setMembersPage] = useState(1);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useOrganization(organizationId);

  const {
    data: membersData,
    isLoading: membersLoading,
    isError: membersError,
    error: membersErrorValue,
    refetch: refetchMembers,
    isFetching: membersFetching,
  } = useOrganizationMembers(organizationId, membersPage, MEMBERS_PAGE_LIMIT);

  const organization = data?.data;
  const members = membersData?.data?.members ?? [];
  const meta = membersData?.data?.metaData;

  if (!organizationId) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/organizations"
          className="inline-flex items-center gap-2 text-sm text-foreground/90 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to organizations
        </Link>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium">Invalid organization ID</p>
            <p className="mt-1 text-sm text-foreground/90">
              The organization ID in the URL is missing or invalid.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          href="/dashboard/organizations"
          className="inline-flex items-center gap-2 text-sm text-foreground/90 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to organizations
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              {organization?.name ?? "Organization details"}
            </h2>
            <p className="text-sm text-foreground/90">
              View organization information and members.
            </p>
          </div>
          {organization ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditing((prev) => !prev)}
              aria-expanded={isEditing}
            >
              <Pencil />
              {isEditing ? "Close editor" : "Edit organization"}
            </Button>
          ) : null}
        </div>
      </div>

      {isEditing && organization ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit organization</CardTitle>
            <CardDescription>Update the organization name.</CardDescription>
          </CardHeader>
          <CardContent>
            <EditOrganizationForm
              organizationId={organizationId}
              defaultName={organization.name}
              onSuccess={() => setIsEditing(false)}
              onCancel={() => setIsEditing(false)}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Organization information</CardTitle>
          <CardDescription>
            Details returned by the organization API.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <DetailSkeleton />
          ) : isError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">
                Could not load organization details
              </p>
              <p className="mt-1 text-sm text-foreground/90">
                {getErrorMessage(error, "Failed to load organization details.")}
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
          ) : !organization ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Organization not found</p>
              <p className="mt-1 text-sm text-foreground/90">
                This organization could not be found or you may not have access.
              </p>
            </div>
          ) : (
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Name
                </dt>
                <dd className="text-sm">{organization.name}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Slug
                </dt>
                <dd className="text-sm">{organization.slug || "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Status
                </dt>
                <dd className="text-sm">{organization.status ?? "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Members
                </dt>
                <dd className="text-sm">
                  {organization._count?.memberships ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Organization ID
                </dt>
                <dd className="break-all text-sm">{organization.id}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Owner ID
                </dt>
                <dd className="break-all text-sm">
                  {organization.ownerId ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Created
                </dt>
                <dd className="text-sm">
                  {formatDate(organization.createdAt)}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/90 uppercase">
                  Updated
                </dt>
                <dd className="text-sm">
                  {formatDate(organization.updatedAt)}
                </dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            Organization members from the organization members endpoint.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {membersLoading ? (
            <MembersSkeleton />
          ) : membersError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Could not load members</p>
              <p className="mt-1 text-sm text-foreground/90">
                {getErrorMessage(
                  membersErrorValue,
                  "Failed to load organization members.",
                )}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => void refetchMembers()}
                disabled={membersFetching}
              >
                {membersFetching ? "Retrying..." : "Try again"}
              </Button>
            </div>
          ) : members.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-sm text-foreground/90">
              No members found for this organization.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-muted/40 text-left">
                    <tr className="border-b">
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {members.map((member) => (
                      <tr key={member.id}>
                        <td className="px-4 py-3">
                          {member.user?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-foreground/80">
                          {member.user?.email ?? "—"}
                        </td>
                        <td className="px-4 py-3">{member.role}</td>
                        <td className="px-4 py-3">{member.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-foreground/90">
                  {meta
                    ? `Page ${meta.page} of ${meta.totalPages} • ${meta.total} member${meta.total === 1 ? "" : "s"}`
                    : "Member list"}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setMembersPage((p) => Math.max(1, p - 1))}
                    disabled={membersPage <= 1 || membersFetching}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setMembersPage((p) =>
                        meta
                          ? Math.min(meta.totalPages || p + 1, p + 1)
                          : p + 1,
                      )
                    }
                    disabled={
                      membersFetching ||
                      (meta
                        ? membersPage >= meta.totalPages
                        : members.length === 0)
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

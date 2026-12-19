"use client";

import { Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { InviteMemberDialog } from "@/components/members/invite-member-dialog";
import { MemberRowActions } from "@/components/members/member-row-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetMe, useOrganization } from "@/hooks";
import { useOrganizationMembersBySlug } from "@/hooks/membership.hook";
import { useActiveOrganizationId } from "@/hooks/use-active-organization";
import { CopyableId } from "@/components/utils/CopyableId";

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

function MembersTableSkeleton() {
  return (
    <div className="space-y-3">
      {["m1", "m2", "m3", "m4", "m5"].map((id) => (
        <div key={id} className="grid grid-cols-4 gap-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export default function MembersPage() {
  const [page, setPage] = useState(1);
  const { activeOrganizationId } = useActiveOrganizationId();

  const { data: meData } = useGetMe();
  const me = meData?.data as { id?: string } | undefined;

  const {
    data: orgData,
    isLoading: orgLoading,
    isError: orgError,
    error: orgErrorValue,
    refetch: refetchOrg,
    isFetching: orgFetching,
  } = useOrganization(activeOrganizationId ?? "");

  const organization = orgData?.data;
  const slug = organization?.slug ?? "";

  const {
    data: membersData,
    isLoading: membersLoading,
    isError: membersError,
    error: membersErrorValue,
    refetch: refetchMembers,
    isFetching: membersFetching,
  } = useOrganizationMembersBySlug(slug, {
    page,
    limit: MEMBERS_PAGE_LIMIT,
  });

  const rawData = membersData?.data as unknown;
  let members: Array<{
    id: string;
    userId: string;
    organizationId: string;
    role: string;
    status: string;
    createdAt?: string;
    updatedAt?: string;
    deleteAt?: string | null;
    user?: { id: string; name: string; email: string };
  }> = [];
  let meta:
    | { page: number; limit: number; total: number; totalPages: number }
    | undefined;

  if (Array.isArray(rawData)) {
    members = rawData as typeof members;
  } else if (rawData && typeof rawData === "object") {
    const obj = rawData as Record<string, unknown>;
    if (Array.isArray(obj.members)) {
      members = obj.members as typeof members;
    } else if (Array.isArray(obj.data)) {
      members = obj.data as typeof members;
    }
    if (obj.metaData && typeof obj.metaData === "object") {
      meta = obj.metaData as typeof meta;
    }
  }

  const myMember = me?.id
    ? members.find((member) => member.userId === me.id)
    : undefined;
  const myRole =
    myMember?.role ??
    (me?.id && organization?.ownerId === me.id ? "OWNER" : undefined);
  const isAdmin =
    typeof myRole === "string" &&
    ["owner", "admin"].includes(myRole.toLowerCase());

  if (!activeOrganizationId) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Members</h2>
          <p className="text-sm text-foreground/70">
            Manage members for the selected organization.
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-muted">
              <Users className="size-5 text-foreground/70" />
            </div>
            <h3 className="mt-4 text-sm font-medium">
              No organization selected
            </h3>
            <p className="mt-1 text-sm text-foreground/70">
              Select an organization first to view and manage its members.
            </p>
            <Button
              render={<Link href="/dashboard/organizations" />}
              className="mt-4"
            >
              Go to organizations
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Members</h2>
          <p className="text-sm text-foreground/70">
            {organization?.name ? (
              <span>
                Manage members for{" "}
                <span className="text-primary font-bold">
                  {organization.name}
                </span>
                .
              </span>
            ) : (
              "Manage members for the selected organization."
            )}
          </p>
        </div>
        {isAdmin && slug ? <InviteMemberDialog slug={slug} /> : null}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Organization members</CardTitle>
            <CardDescription>
              {slug
                ? `Showing members for /${slug}.`
                : "Member list for the selected organization."}
            </CardDescription>
          </div>
          {meta ? (
            <p className="text-xs text-foreground/70">
              {meta.total} total member{meta.total === 1 ? "" : "s"}
            </p>
          ) : null}
        </CardHeader>
        <CardContent>
          {orgLoading ? (
            <MembersTableSkeleton />
          ) : orgError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Could not load organization</p>
              <p className="mt-1 text-sm text-foreground/70">
                {getErrorMessage(orgErrorValue, "Failed to load organization.")}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => void refetchOrg()}
                disabled={orgFetching}
              >
                {orgFetching ? "Retrying..." : "Try again"}
              </Button>
            </div>
          ) : !slug ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">
                Organization slug not available
              </p>
              <p className="mt-1 text-sm text-foreground/70">
                The selected organization does not have a slug, so members
                cannot be loaded.
              </p>
            </div>
          ) : membersLoading ? (
            <MembersTableSkeleton />
          ) : membersError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Could not load members</p>
              <p className="mt-1 text-sm text-foreground/70">
                {getErrorMessage(membersErrorValue, "Failed to load members.")}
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
            <div className="rounded-lg border border-dashed p-8 text-center">
              <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-muted">
                <Users className="size-5 text-foreground/70" />
              </div>
              <h3 className="mt-4 text-sm font-medium">No members found</h3>
              <p className="mt-1 text-sm text-foreground/70">
                {isAdmin
                  ? "Invite a member to get started."
                  : "There are no members to show for this organization."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member Id</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-16 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">
                          <CopyableId id={member?.id} length={15} />
                        </TableCell>
                        <TableCell className="font-medium">
                          {member.user?.name ?? "—"}
                        </TableCell>
                        <TableCell className="text-foreground/80">
                          {member.user?.email ?? "—"}
                        </TableCell>
                        <TableCell>{member.role || "—"}</TableCell>
                        <TableCell>{member.status || "—"}</TableCell>
                        <TableCell className="text-right">
                          <MemberRowActions
                            slug={slug}
                            member={member}
                            canManage={isAdmin}
                            isOwner={
                              organization?.ownerId === member.userId ||
                              member.role?.toLowerCase() === "owner"
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {meta ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-foreground/70">
                    Page {meta.page} of {Math.max(meta.totalPages, 1)}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1 || membersFetching}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPage((p) =>
                          meta.totalPages
                            ? Math.min(meta.totalPages, p + 1)
                            : p + 1,
                        )
                      }
                      disabled={
                        membersFetching ||
                        (meta.totalPages
                          ? page >= meta.totalPages
                          : members.length === 0)
                      }
                    >
                      Next
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

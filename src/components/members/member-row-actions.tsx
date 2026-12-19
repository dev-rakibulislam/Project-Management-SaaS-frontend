"use client";

import { MoreHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

import type {
  OrganizationMemberRole,
  OrganizationMemberStatus,
  OrganizationMembership,
} from "@/api/membership.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useOrganizationMember,
  useRemoveOrganizationMember,
  useUpdateOrganizationMemberRole,
  useUpdateOrganizationMemberStatus,
} from "@/hooks";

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

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
        {label}
      </dt>
      <dd className="break-all text-sm">{value || "—"}</dd>
    </div>
  );
}

function MemberDetailsDialog({
  slug,
  memberId,
  open,
  onOpenChange,
}: {
  slug: string;
  memberId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useOrganizationMember(slug, open ? memberId : "");
  const member = data?.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Member details</DialogTitle>
          <DialogDescription>
            Membership information for this organization member.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {["d1", "d2", "d3", "d4", "d5", "d6"].map((id) => (
              <div key={id} className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-dashed p-4">
            <p className="text-sm font-medium">Could not load member details</p>
            <p className="mt-1 text-sm text-foreground/70">
              {getErrorMessage(error, "Failed to load member details.")}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              {isFetching ? "Retrying..." : "Try again"}
            </Button>
          </div>
        ) : !member ? (
          <p className="text-sm text-foreground/70">Member not found.</p>
        ) : (
          <dl className="grid gap-4 sm:grid-cols-2">
            <DetailRow label="Name" value={member.user?.name ?? "—"} />
            <DetailRow label="Email" value={member.user?.email ?? "—"} />
            <DetailRow label="Role" value={member.role} />
            <DetailRow label="Status" value={member.status} />
            <DetailRow label="Member ID" value={member.id} />
            <DetailRow label="User ID" value={member.userId} />
            <DetailRow label="Organization ID" value={member.organizationId} />
            <DetailRow label="Created" value={formatDate(member.createdAt)} />
            <DetailRow label="Updated" value={formatDate(member.updatedAt)} />
          </dl>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChangeRoleDialog({
  slug,
  member,
  open,
  onOpenChange,
}: {
  slug: string;
  member: OrganizationMembership;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [role, setRole] = useState<OrganizationMemberRole>(
    member.role === "MEMBER" ? "MEMBER" : "ORG_ADMIN",
  );
  const { mutateAsync, isPending } = useUpdateOrganizationMemberRole(slug);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const result = await mutateAsync({
        memberId: member.id,
        payload: { role },
      });
      toast.success(result?.message ?? "Member role updated.");
      onOpenChange(false);
    } catch (error) {
      toast.error("Could not update role", {
        description: getErrorMessage(error, "Failed to update member role."),
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (next) setRole(member.role === "MEMBER" ? "MEMBER" : "ORG_ADMIN");
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change role</DialogTitle>
          <DialogDescription>
            Update the role for{" "}
            {member.user?.name ?? member.user?.email ?? "this member"}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor={`role-${member.id}`}>Role</FieldLabel>
              <select
                id={`role-${member.id}`}
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as OrganizationMemberRole)
                }
                disabled={isPending}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                aria-label="Organization member role"
              >
                <option value="MEMBER">Member</option>
                <option value="ORG_ADMIN">Organization admin</option>
              </select>
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save role"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ChangeStatusDialog({
  slug,
  member,
  open,
  onOpenChange,
}: {
  slug: string;
  member: OrganizationMembership;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [status, setStatus] = useState<OrganizationMemberStatus>(
    member.status === "BLOCK" ? "BLOCK" : "ACTIVE",
  );
  const { mutateAsync, isPending } = useUpdateOrganizationMemberStatus(slug);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const result = await mutateAsync({
        memberId: member.id,
        payload: { status },
      });
      toast.success(result?.message ?? "Member status updated.");
      onOpenChange(false);
    } catch (error) {
      toast.error("Could not update status", {
        description: getErrorMessage(error, "Failed to update member status."),
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (next) setStatus(member.status as OrganizationMemberStatus);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change status</DialogTitle>
          <DialogDescription>
            Update the status for{" "}
            {member.user?.name ?? member.user?.email ?? "this member"}.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor={`status-${member.id}`}>Status</FieldLabel>
              <select
                id={`status-${member.id}`}
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as OrganizationMemberStatus)
                }
                disabled={isPending}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                aria-label="Organization member status"
              >
                <option value="ACTIVE">Active</option>
                <option value="BLOCK">Blocked</option>
              </select>
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save status"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RemoveMemberDialog({
  slug,
  member,
  open,
  onOpenChange,
}: {
  slug: string;
  member: OrganizationMembership;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutateAsync, isPending } = useRemoveOrganizationMember(slug);
  const name = member.user?.name ?? member.user?.email ?? member.userId;

  const handleRemove = async () => {
    try {
      const result = await mutateAsync(member.id);
      toast.success(result?.message ?? "Member removed.");
      onOpenChange(false);
    } catch (error) {
      toast.error("Could not remove member", {
        description: getErrorMessage(error, "Failed to remove member."),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove member</DialogTitle>
          <DialogDescription>
            Remove <span className="font-medium text-foreground">{name}</span>{" "}
            from this organization? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleRemove()}
            disabled={isPending}
          >
            {isPending ? "Removing..." : "Remove member"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function MemberRowActions({
  slug,
  member,
  canManage,
  isOwner = false,
}: {
  slug: string;
  member: OrganizationMembership;
  canManage: boolean;
  isOwner?: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Open member actions"
            />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => setDetailsOpen(true)}>
            View details
          </DropdownMenuItem>
          {canManage ? (
            <>
              <DropdownMenuSeparator />
              {!isOwner ? (
                <>
                  <DropdownMenuItem onClick={() => setRoleOpen(true)}>
                    Change role
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusOpen(true)}>
                    Change status
                  </DropdownMenuItem>
                </>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={isOwner}
                onClick={() => {
                  if (!isOwner) setRemoveOpen(true);
                }}
              >
                Remove member
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <MemberDetailsDialog
        slug={slug}
        memberId={member.id}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
      {canManage ? (
        <>
          <ChangeRoleDialog
            slug={slug}
            member={member}
            open={roleOpen}
            onOpenChange={setRoleOpen}
          />
          <ChangeStatusDialog
            slug={slug}
            member={member}
            open={statusOpen}
            onOpenChange={setStatusOpen}
          />
          <RemoveMemberDialog
            slug={slug}
            member={member}
            open={removeOpen}
            onOpenChange={setRemoveOpen}
          />
        </>
      ) : null}
    </>
  );
}

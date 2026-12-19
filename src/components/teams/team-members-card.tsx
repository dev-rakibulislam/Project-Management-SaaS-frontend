"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { TeamMember } from "@/api/team-membership.api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAddTeamMember,
  useRemoveTeamMember,
  useTeamMember,
  useTeamMembers,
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

function AddTeamMemberDialog({
  slug,
  teamId,
  existingMembershipIds,
}: {
  slug: string;
  teamId: string;
  existingMembershipIds: Set<string>;
}) {
  const [open, setOpen] = useState(false);
  const [membershipId, setMembershipId] = useState("");
  const { mutateAsync, isPending } = useAddTeamMember(slug, teamId);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = membershipId.trim();
    if (!trimmed) {
      toast.error("Membership ID is required.");
      return;
    }
    if (existingMembershipIds.has(trimmed)) {
      toast.error("This member is already in the team.");
      return;
    }
    try {
      const result = await mutateAsync({ membershipId: trimmed });
      toast.success(result?.message ?? "Team member added.");
      setMembershipId("");
      setOpen(false);
    } catch (error) {
      toast.error("Could not add team member", {
        description: getErrorMessage(error, "Failed to add team member."),
      });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setMembershipId("");
      }}
    >
      <DialogTrigger render={<Button type="button" size="sm" />}>
        Add member
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add team member</DialogTitle>
          <DialogDescription>
            Add an organization member to this team using their membership ID.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="team-membership-id">
                Membership ID
              </FieldLabel>
              <Input
                id="team-membership-id"
                value={membershipId}
                onChange={(e) => setMembershipId(e.target.value)}
                placeholder="Enter organization membership ID"
                autoComplete="off"
                disabled={isPending}
              />
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Adding..." : "Add member"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TeamMemberDetailsDialog({
  slug,
  teamId,
  teamMemberId,
  open,
  onOpenChange,
}: {
  slug: string;
  teamId: string;
  teamMemberId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTeamMember(slug, teamId, open ? teamMemberId : "");
  const member = data?.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Team member details</DialogTitle>
          <DialogDescription>Details for this team member.</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {["d1", "d2", "d3", "d4"].map((id) => (
              <div key={id} className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-dashed p-4">
            <p className="text-sm font-medium">
              Could not load team member details
            </p>
            <p className="mt-1 text-sm text-foreground/70">
              {getErrorMessage(error, "Failed to load team member details.")}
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
          <p className="text-sm text-foreground/70">Team member not found.</p>
        ) : (
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Name
              </dt>
              <dd className="text-sm">
                {member.membership?.user?.name ?? "—"}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Email
              </dt>
              <dd className="text-sm">
                {member.membership?.user?.email ?? "—"}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Team member ID
              </dt>
              <dd className="break-all text-sm">{member.id}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Membership ID
              </dt>
              <dd className="break-all text-sm">{member.membershipId}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Org role
              </dt>
              <dd className="text-sm">{member.membership?.role ?? "—"}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Org status
              </dt>
              <dd className="text-sm">{member.membership?.status ?? "—"}</dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                Created
              </dt>
              <dd className="text-sm">{formatDate(member.createdAt)}</dd>
            </div>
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

function RemoveTeamMemberDialog({
  slug,
  teamId,
  member,
  open,
  onOpenChange,
}: {
  slug: string;
  teamId: string;
  member: TeamMember;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutateAsync, isPending } = useRemoveTeamMember(slug, teamId);
  const name =
    member.membership?.user?.name ??
    member.membership?.user?.email ??
    member.membershipId;

  const handleRemove = async () => {
    try {
      const result = await mutateAsync(member.id);
      toast.success(result?.message ?? "Team member removed.");
      onOpenChange(false);
    } catch (error) {
      toast.error("Could not remove team member", {
        description: getErrorMessage(error, "Failed to remove team member."),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove team member</DialogTitle>
          <DialogDescription>
            Remove <span className="font-medium text-foreground">{name}</span>{" "}
            from this team?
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

function TeamMemberRow({
  slug,
  teamId,
  member,
}: {
  slug: string;
  teamId: string;
  member: TeamMember;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const name = member.membership?.user?.name ?? "—";
  const email = member.membership?.user?.email ?? "—";

  return (
    <>
      <TableRow>
        <TableCell className="font-medium">{name}</TableCell>
        <TableCell className="text-foreground/80">{email}</TableCell>
        <TableCell className="break-all">{member.membershipId}</TableCell>
        <TableCell className="text-right">
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDetailsOpen(true)}
            >
              View
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setRemoveOpen(true)}
            >
              Remove
            </Button>
          </div>
        </TableCell>
      </TableRow>

      <TeamMemberDetailsDialog
        slug={slug}
        teamId={teamId}
        teamMemberId={member.id}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
      <RemoveTeamMemberDialog
        slug={slug}
        teamId={teamId}
        member={member}
        open={removeOpen}
        onOpenChange={setRemoveOpen}
      />
    </>
  );
}

export function TeamMembersCard({
  slug,
  teamId,
}: {
  slug: string;
  teamId: string;
}) {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useTeamMembers(slug, teamId);
  const members = data?.data ?? [];
  const existingMembershipIds = new Set(members.map((m) => m.membershipId));

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle>Team members</CardTitle>
          <CardDescription>Members assigned to this team.</CardDescription>
        </div>
        {slug && teamId ? (
          <AddTeamMemberDialog
            slug={slug}
            teamId={teamId}
            existingMembershipIds={existingMembershipIds}
          />
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {["t1", "t2", "t3"].map((id) => (
              <div key={id} className="grid grid-cols-3 gap-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-dashed p-6">
            <p className="text-sm font-medium">Could not load team members</p>
            <p className="mt-1 text-sm text-foreground/70">
              {getErrorMessage(error, "Failed to load team members.")}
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
        ) : members.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-sm text-foreground/70">
            No team members yet. Add an organization member using their
            membership ID.
          </div>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Membership ID</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TeamMemberRow
                    key={member.id}
                    slug={slug}
                    teamId={teamId}
                    member={member}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

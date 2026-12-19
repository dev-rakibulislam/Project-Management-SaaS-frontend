"use client";

import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { EditTeamForm } from "@/components/teams/team-form";
import { TeamMembersCard } from "@/components/teams/team-members-card";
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
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrganization } from "@/hooks";
import { useDeleteTeam, useTeam } from "@/hooks/team.hook";
import { useActiveOrganizationId } from "@/hooks/use-active-organization";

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
    <div className="grid gap-4 sm:grid-cols-2">
      {["d1", "d2", "d3", "d4"].map((id) => (
        <div key={id} className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-36" />
        </div>
      ))}
    </div>
  );
}

export default function TeamDetailsPage() {
  const params = useParams<{ teamId: string }>();
  const teamId = typeof params?.teamId === "string" ? params.teamId : "";
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { activeOrganizationId } = useActiveOrganizationId();
  const { data: orgData, isLoading: orgLoading } = useOrganization(
    activeOrganizationId ?? "",
  );
  const organization = orgData?.data;
  const slug = organization?.slug ?? "";

  const { data, isLoading, isError, error, refetch, isFetching } = useTeam(
    slug,
    teamId,
  );
  const team = data?.data;

  const { mutateAsync: deleteTeam, isPending: isDeleting } =
    useDeleteTeam(slug);

  const handleDelete = async () => {
    if (!team) return;
    try {
      const result = await deleteTeam(team.id);
      toast.success(result?.message ?? "Team deleted.");
      setDeleteOpen(false);
      router.push("/dashboard/teams");
    } catch (err) {
      toast.error("Could not delete team", {
        description: getErrorMessage(err, "Failed to delete team."),
      });
    }
  };

  if (!activeOrganizationId) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/teams"
          className="inline-flex items-center gap-2 text-sm text-foreground/90 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to teams
        </Link>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium">No organization selected</p>
            <p className="mt-1 text-sm text-foreground/70">
              Select an organization to view team details.
            </p>
            <Button
              render={<Link href="/dashboard/organizations" />}
              className="mt-4"
              variant="outline"
            >
              Go to organizations
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!teamId) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/teams"
          className="inline-flex items-center gap-2 text-sm text-foreground/90 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to teams
        </Link>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium">Invalid team ID</p>
            <p className="mt-1 text-sm text-foreground/70">
              The team ID in the URL is missing or invalid.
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
          href="/dashboard/teams"
          className="inline-flex items-center gap-2 text-sm text-foreground/90 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to teams
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              {team?.name ?? "Team details"}
            </h2>
            <p className="text-sm text-foreground/70">
              {organization?.name
                ? `Team in ${organization.name}.`
                : "View and manage this team."}
            </p>
          </div>
          {team ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing((v) => !v)}
                aria-expanded={isEditing}
              >
                <Pencil />
                {isEditing ? "Close editor" : "Edit team"}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 />
                Delete
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {isEditing && team && slug ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit team</CardTitle>
            <CardDescription>
              Update the team name or description.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EditTeamForm
              slug={slug}
              team={team}
              onSuccess={() => setIsEditing(false)}
              onCancel={() => setIsEditing(false)}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Team information</CardTitle>
          <CardDescription>Details returned by the team API.</CardDescription>
        </CardHeader>
        <CardContent>
          {orgLoading || isLoading ? (
            <DetailSkeleton />
          ) : !slug ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">
                Organization slug not available
              </p>
              <p className="mt-1 text-sm text-foreground/70">
                The selected organization does not have a slug, so this team
                cannot be loaded.
              </p>
            </div>
          ) : isError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Could not load team</p>
              <p className="mt-1 text-sm text-foreground/70">
                {getErrorMessage(error, "Failed to load team details.")}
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
          ) : !team ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Team not found</p>
              <p className="mt-1 text-sm text-foreground/70">
                This team could not be found or you may not have access.
              </p>
            </div>
          ) : (
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                  Name
                </dt>
                <dd className="text-sm">{team.name}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                  Team ID
                </dt>
                <dd className="break-all text-sm">{team.id}</dd>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                  Description
                </dt>
                <dd className="text-sm whitespace-pre-wrap">
                  {team.description || "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                  Organization ID
                </dt>
                <dd className="break-all text-sm">
                  {team.organizationId ?? "—"}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                  Created
                </dt>
                <dd className="text-sm">{formatDate(team.createdAt)}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium tracking-wide text-foreground/70 uppercase">
                  Updated
                </dt>
                <dd className="text-sm">{formatDate(team.updatedAt)}</dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      {slug && teamId ? <TeamMembersCard slug={slug} teamId={teamId} /> : null}

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete team</DialogTitle>
            <DialogDescription>
              Delete{" "}
              <span className="font-medium text-foreground">
                {team?.name ?? "this team"}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete team"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

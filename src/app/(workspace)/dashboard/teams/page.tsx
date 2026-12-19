"use client";

import { Plus, Users2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CreateTeamForm } from "@/components/teams/team-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrganization } from "@/hooks";
import { useTeams } from "@/hooks/team.hook";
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

function TeamsListSkeleton() {
  return (
    <div className="space-y-3">
      {["t1", "t2", "t3"].map((id) => (
        <div
          key={id}
          className="flex items-center justify-between gap-4 rounded-lg border p-4"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64" />
          </div>
          <Skeleton className="h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

export default function TeamsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { activeOrganizationId } = useActiveOrganizationId();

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
    data: teamsData,
    isLoading: teamsLoading,
    isError: teamsError,
    error: teamsErrorValue,
    refetch: refetchTeams,
    isFetching: teamsFetching,
  } = useTeams(slug);

  const teams = teamsData?.data ?? [];

  if (!activeOrganizationId) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Teams</h2>
          <p className="text-sm text-foreground/70">
            Manage teams for the selected organization.
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-muted">
              <Users2 className="size-5 text-foreground/70" />
            </div>
            <h3 className="mt-4 text-sm font-medium">
              No organization selected
            </h3>
            <p className="mt-1 text-sm text-foreground/70">
              Select an organization first to view and manage its teams.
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
          <h2 className="text-2xl font-semibold tracking-tight">Teams</h2>
          <p className="text-sm text-foreground/70">
            {organization?.name
              ? `Manage teams for ${organization.name}.`
              : "Manage teams for the selected organization."}
          </p>
        </div>
        {slug ? (
          <Button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            aria-expanded={showCreate}
          >
            <Plus />
            New team
          </Button>
        ) : null}
      </div>

      {showCreate && slug ? (
        <Card>
          <CardHeader>
            <CardTitle>Create team</CardTitle>
            <CardDescription>
              Add a new team to this organization.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateTeamForm
              slug={slug}
              onSuccess={() => setShowCreate(false)}
              onCancel={() => setShowCreate(false)}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Teams</CardTitle>
          <CardDescription>
            {slug
              ? `Teams in /${slug}.`
              : "Teams for the selected organization."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {orgLoading ? (
            <TeamsListSkeleton />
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
                The selected organization does not have a slug, so teams cannot
                be loaded.
              </p>
            </div>
          ) : teamsLoading ? (
            <TeamsListSkeleton />
          ) : teamsError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="text-sm font-medium">Could not load teams</p>
              <p className="mt-1 text-sm text-foreground/70">
                {getErrorMessage(teamsErrorValue, "Failed to load teams.")}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => void refetchTeams()}
                disabled={teamsFetching}
              >
                {teamsFetching ? "Retrying..." : "Try again"}
              </Button>
            </div>
          ) : teams.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-muted">
                <Users2 className="size-5 text-foreground/70" />
              </div>
              <h3 className="mt-4 text-sm font-medium">No teams yet</h3>
              <p className="mt-1 text-sm text-foreground/70">
                Create a team to organize members and projects.
              </p>
              <Button
                type="button"
                className="mt-4"
                onClick={() => setShowCreate(true)}
              >
                <Plus />
                Create team
              </Button>
            </div>
          ) : (
            <ul className="divide-y rounded-lg border">
              {teams.map((team) => (
                <li
                  key={team.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{team.name}</p>
                    {team.description ? (
                      <p className="mt-1 truncate text-sm text-foreground/70">
                        {team.description}
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-foreground/70">
                        No description
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href={`/dashboard/teams/${team.id}`} />}
                  >
                    View
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

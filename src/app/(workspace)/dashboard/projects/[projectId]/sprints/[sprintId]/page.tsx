"use client";

import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SprintForm, sprintFormValues } from "@/components/sprints/sprint-form";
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
  useDeleteSprint,
  useOrganization,
  useProject,
  useSprint,
  useUpdateSprint,
} from "@/hooks";
import { useActiveOrganizationId } from "@/hooks/use-active-organization";

function errorMessage(error: unknown) {
  const value = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return value.response?._data?.message ?? value.message ?? "Please try again.";
}

function displayDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString() : "Not set";
}

export default function SprintDetailsPage() {
  const { projectId, sprintId } = useParams<{
    projectId: string;
    sprintId: string;
  }>();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const { activeOrganizationId } = useActiveOrganizationId();
  const organizationQuery = useOrganization(activeOrganizationId ?? "");
  const slug = organizationQuery.data?.data.slug ?? "";
  const projectQuery = useProject(slug, projectId);
  const sprintQuery = useSprint(slug, projectId, sprintId);
  const update = useUpdateSprint(slug, projectId, sprintId);
  const remove = useDeleteSprint(slug, projectId);
  const sprint = sprintQuery.data?.data;
  const project = projectQuery.data?.data;

  if (!activeOrganizationId) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h2 className="font-semibold">No organization selected</h2>
          <p className="mt-2 text-sm text-foreground/70">
            Select the organization that contains this project.
          </p>
          <Button
            className="mt-4"
            render={<Link href="/dashboard/organizations" />}
          >
            Go to organizations
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (
    organizationQuery.isLoading ||
    projectQuery.isLoading ||
    sprintQuery.isLoading
  ) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (
    organizationQuery.isError ||
    projectQuery.isError ||
    sprintQuery.isError ||
    !sprint ||
    !project
  ) {
    const queryError =
      organizationQuery.error ?? projectQuery.error ?? sprintQuery.error;
    return (
      <Card>
        <CardContent className="p-8">
          <p className="font-medium">Could not load sprint</p>
          <p className="mt-1 text-sm text-foreground/70">
            {errorMessage(queryError ?? new Error("Sprint not found."))}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => {
              if (organizationQuery.isError) void organizationQuery.refetch();
              else if (projectQuery.isError) void projectQuery.refetch();
              else void sprintQuery.refetch();
            }}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const submitUpdate = async (values: ReturnType<typeof sprintFormValues>) => {
    try {
      const result = await update.mutateAsync({
        name: values.name.trim(),
        goal: values.goal.trim() || undefined,
        status: values.status,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      });
      toast.success(result.message || "Sprint updated.");
      setEditing(false);
    } catch (error) {
      toast.error("Could not update sprint", {
        description: errorMessage(error),
      });
    }
  };

  const deleteSprint = async () => {
    if (
      !window.confirm(`Delete “${sprint.name}”? This action cannot be undone.`)
    ) {
      return;
    }
    try {
      const result = await remove.mutateAsync(sprint.id);
      toast.success(result.message || "Sprint deleted.");
      router.push(`/dashboard/projects/${project.id}`);
    } catch (error) {
      toast.error("Could not delete sprint", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="mb-2 -ml-2"
            render={<Link href={`/dashboard/projects/${project.id}`} />}
          >
            <ArrowLeft /> {project.name}
          </Button>
          <h2 className="text-2xl font-semibold tracking-tight">
            {sprint.name}
          </h2>
          <p className="mt-1 text-sm text-foreground/70">
            Sprint in {project.name}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setEditing((value) => !value)}
          >
            {editing ? "Cancel edit" : "Edit sprint"}
          </Button>
          <Button
            variant="destructive"
            onClick={() => void deleteSprint()}
            disabled={remove.isPending}
          >
            <Trash2 /> {remove.isPending ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </div>

      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit sprint</CardTitle>
            <CardDescription>
              Sprint name is required by the backend for updates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SprintForm
              key={sprint.id}
              initialValues={sprintFormValues(sprint)}
              submitLabel="Save changes"
              isPending={update.isPending}
              onCancel={() => setEditing(false)}
              onSubmit={submitUpdate}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Sprint information</CardTitle>
          <CardDescription>
            Details returned for this sprint in the selected project.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="text-xs font-medium uppercase text-foreground/70">
              Status
            </p>
            <span className="mt-2 inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
              {sprint.status}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-foreground/70">
              Goal
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm">
              {sprint.goal || "No goal provided."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Start date
              </p>
              <p className="mt-1 text-sm">{displayDate(sprint.startDate)}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                End date
              </p>
              <p className="mt-1 text-sm">{displayDate(sprint.endDate)}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Created
              </p>
              <p className="mt-1 text-sm">
                {new Date(sprint.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Updated
              </p>
              <p className="mt-1 text-sm">
                {new Date(sprint.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import {
  ArrowLeft,
  CalendarDays,
  ListTodo,
  Plus,
  Timer,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  ProjectForm,
  projectFormValues,
} from "@/components/projects/project-form";
import { SprintForm, sprintFormValues } from "@/components/sprints/sprint-form";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAssignProjectTeam,
  useCreateSprint,
  useDeleteProject,
  useOrganization,
  useProject,
  useSprints,
  useTeams,
  useUpdateProject,
} from "@/hooks";
import { useActiveOrganizationId } from "@/hooks/use-active-organization";

function errorMessage(error: unknown) {
  const e = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return e.response?._data?.message ?? e.message ?? "Please try again.";
}

function prettyDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString() : "Not set";
}

export default function ProjectDetailsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [creatingSprint, setCreatingSprint] = useState(false);
  const { activeOrganizationId } = useActiveOrganizationId();
  const organizationQuery = useOrganization(activeOrganizationId ?? "");
  const slug = organizationQuery.data?.data.slug ?? "";
  const projectQuery = useProject(slug, projectId);
  const sprintsQuery = useSprints(slug, projectId);
  const createSprint = useCreateSprint(slug, projectId);
  const teamsQuery = useTeams(slug);
  const update = useUpdateProject(slug, projectId);
  const assign = useAssignProjectTeam(slug, projectId);
  const remove = useDeleteProject(slug);
  const project = projectQuery.data?.data;
  const teams = teamsQuery.data?.data ?? [];
  const sprints = sprintsQuery.data?.data ?? [];

  if (!activeOrganizationId)
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h2 className="font-semibold">No organization selected</h2>
          <p className="mt-2 text-sm text-foreground/70">
            Select an organization to view this project.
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
  if (organizationQuery.isLoading || projectQuery.isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  if (organizationQuery.isError || projectQuery.isError || !project)
    return (
      <Card>
        <CardContent className="p-8">
          <p className="font-medium">Could not load project</p>
          <p className="mt-1 text-sm text-foreground/70">
            {errorMessage(
              organizationQuery.error ??
                projectQuery.error ??
                new Error("Project not found."),
            )}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() =>
              void (organizationQuery.isError
                ? organizationQuery.refetch()
                : projectQuery.refetch())
            }
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );

  const submitUpdate = async (values: ReturnType<typeof projectFormValues>) => {
    try {
      const result = await update.mutateAsync({
        name: values.name.trim(),
        description: values.description.trim() || null,
        teamId: values.teamId || null,
        status: values.status,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      });
      toast.success(result.message || "Project updated.");
      setEditing(false);
    } catch (error) {
      toast.error("Could not update project", {
        description: errorMessage(error),
      });
    }
  };

  const assignTeam = async (teamId: string) => {
    if (!teamId || teamId === project.teamId) return;
    try {
      const result = await assign.mutateAsync({ teamId });
      toast.success(result.message || "Team assigned.");
    } catch (error) {
      toast.error("Could not assign team", {
        description: errorMessage(error),
      });
    }
  };

  const deleteProject = async () => {
    if (
      !window.confirm(`Delete “${project.name}”? This action cannot be undone.`)
    )
      return;
    try {
      const result = await remove.mutateAsync(project.id);
      toast.success(result.message || "Project deleted.");
      router.push("/dashboard/projects");
    } catch (error) {
      toast.error("Could not delete project", {
        description: errorMessage(error),
      });
    }
  };

  const submitSprint = async (values: ReturnType<typeof sprintFormValues>) => {
    try {
      const result = await createSprint.mutateAsync({
        name: values.name.trim(),
        goal: values.goal.trim() || undefined,
        status: values.status,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      });
      toast.success(result.message || "Sprint created.");
      setCreatingSprint(false);
    } catch (error) {
      toast.error("Could not create sprint", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="mb-2 -ml-2"
            render={<Link href="/dashboard/projects" />}
          >
            <ArrowLeft /> Projects
          </Button>
          <h2 className="text-2xl font-semibold tracking-tight">
            {project.name}
          </h2>
          <p className="mt-1 text-sm text-foreground/70">
            Project in{" "}
            {organizationQuery.data?.data.name ?? "the selected organization"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setEditing((value) => !value)}
          >
            {editing ? "Cancel edit" : "Edit project"}
          </Button>
          <Button
            variant="destructive"
            onClick={() => void deleteProject()}
            disabled={remove.isPending}
          >
            <Trash2 />
            {remove.isPending ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </div>
      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit project</CardTitle>
            <CardDescription>Update the project details.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectForm
              key={project.id}
              initialValues={projectFormValues(project)}
              teams={teams}
              isPending={update.isPending}
              submitLabel="Save changes"
              onCancel={() => setEditing(false)}
              onSubmit={submitUpdate}
            />
          </CardContent>
        </Card>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Project information</CardTitle>
            <CardDescription>
              Current project details from the organization workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Status
              </p>
              <span className="mt-2 inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                {project.status.replaceAll("_", " ")}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Description
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">
                {project.description || "No description provided."}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Start date
                </p>
                <p className="mt-1 text-sm">{prettyDate(project.startDate)}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  End date
                </p>
                <p className="mt-1 text-sm">{prettyDate(project.endDate)}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Created
              </p>
              <p className="mt-1 text-sm">
                {new Date(project.createdAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Assigned team</CardTitle>
              <CardDescription>
                Choose a team from this organization.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm font-medium">
                {project.team?.name ?? "No team assigned"}
              </p>
              {teamsQuery.isError ? (
                <p className="text-sm text-destructive">
                  Could not load teams: {errorMessage(teamsQuery.error)}
                </p>
              ) : (
                <select
                  aria-label="Assign project team"
                  value={project.teamId ?? ""}
                  onChange={(event) => void assignTeam(event.target.value)}
                  disabled={assign.isPending || teamsQuery.isLoading}
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                  <option value="">Select a team</option>
                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
              )}
              {assign.isPending ? (
                <p className="text-xs text-foreground/70">Assigning team…</p>
              ) : null}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Project work</CardTitle>
              <CardDescription>
                Open the work areas associated with this project.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button
                variant="outline"
                className="justify-start"
                render={
                  <Link href={`/dashboard/projects/${project.id}/sprints`} />
                }
              >
                <Timer /> Sprints
              </Button>
              <Button
                variant="outline"
                className="justify-start"
                render={
                  <Link
                    href={`/dashboard/tasks?projectId=${encodeURIComponent(project.id)}`}
                  />
                }
              >
                <ListTodo /> Tasks
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Sprints</CardTitle>
            <CardDescription>
              Plan and track timeboxed work for this project.
            </CardDescription>
          </div>
          <Button onClick={() => setCreatingSprint(true)}>
            <Plus /> New sprint
          </Button>
        </CardHeader>
        <CardContent>
          {sprintsQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-16 w-full" />
              ))}
            </div>
          ) : sprintsQuery.isError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="font-medium">Could not load sprints</p>
              <p className="mt-1 text-sm text-foreground/70">
                {errorMessage(sprintsQuery.error)}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => void sprintsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : sprints.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <Timer className="mx-auto size-8 text-foreground/70" />
              <h3 className="mt-3 font-medium">No sprints yet</h3>
              <p className="mt-1 text-sm text-foreground/70">
                Create a sprint to plan a focused period of work.
              </p>
              <Button className="mt-4" onClick={() => setCreatingSprint(true)}>
                <Plus /> Create sprint
              </Button>
            </div>
          ) : (
            <ul className="divide-y rounded-lg border">
              {sprints.map((sprint) => (
                <li
                  key={sprint.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/projects/${project.id}/sprints/${sprint.id}`}
                      className="font-medium hover:underline"
                    >
                      {sprint.name}
                    </Link>
                    {sprint.goal ? (
                      <p className="mt-1 truncate text-sm text-foreground/70">
                        {sprint.goal}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                      {sprint.status}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-foreground/70">
                      <CalendarDays className="size-3.5" />
                      {sprint.startDate
                        ? new Date(sprint.startDate).toLocaleDateString()
                        : "No start date"}
                      {sprint.endDate
                        ? ` – ${new Date(sprint.endDate).toLocaleDateString()}`
                        : ""}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      render={
                        <Link
                          href={`/dashboard/projects/${project.id}/sprints/${sprint.id}`}
                        />
                      }
                    >
                      View sprint
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      <Dialog open={creatingSprint} onOpenChange={setCreatingSprint}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create sprint</DialogTitle>
            <DialogDescription>
              Add a sprint to {project.name}. The name is required; dates and
              goal are optional.
            </DialogDescription>
          </DialogHeader>
          <SprintForm
            initialValues={sprintFormValues()}
            submitLabel="Create sprint"
            isPending={createSprint.isPending}
            onCancel={() => setCreatingSprint(false)}
            onSubmit={submitSprint}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

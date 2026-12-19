"use client";

import { FolderKanban, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  ProjectForm,
  projectFormValues,
} from "@/components/projects/project-form";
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
  useCreateProject,
  useOrganization,
  useProjects,
  useTeams,
} from "@/hooks";
import { useActiveOrganizationId } from "@/hooks/use-active-organization";

function message(error: unknown) {
  const e = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return e.response?._data?.message ?? e.message ?? "Please try again.";
}

function Status({ value }: { value: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
    COMPLETED: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
    CANCELLED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
    ON_HOLD:
      "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    PLANNING: "bg-muted text-foreground",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${colors[value] ?? "bg-muted"}`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}

export default function ProjectsPage() {
  const [creating, setCreating] = useState(false);
  const { activeOrganizationId } = useActiveOrganizationId();
  const org = useOrganization(activeOrganizationId ?? "");
  const slug = org.data?.data.slug ?? "";
  const projectsQuery = useProjects(slug);
  const teamsQuery = useTeams(slug);
  const create = useCreateProject(slug);
  const projects = projectsQuery.data?.data ?? [];
  const teams = teamsQuery.data?.data ?? [];

  if (!activeOrganizationId)
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h2 className="font-semibold">No organization selected</h2>
          <p className="mt-2 text-sm text-foreground/70">
            Select an organization to see its projects.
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
          <p className="text-sm text-foreground/70">
            Projects in {org.data?.data.name ?? "the selected organization"}.
          </p>
        </div>
        {slug ? (
          <Button onClick={() => setCreating((value) => !value)}>
            <Plus /> New project
          </Button>
        ) : null}
      </div>
      {creating && slug ? (
        <Card>
          <CardHeader>
            <CardTitle>Create project</CardTitle>
            <CardDescription>
              Set up a project for this organization.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectForm
              initialValues={projectFormValues()}
              teams={teams}
              isPending={create.isPending}
              submitLabel="Create project"
              onCancel={() => setCreating(false)}
              onSubmit={async (values) => {
                try {
                  const result = await create.mutateAsync({
                    name: values.name.trim(),
                    description: values.description.trim() || undefined,
                    status: values.status,
                    startDate: values.startDate || undefined,
                    endDate: values.endDate || undefined,
                    teamId: values.teamId || undefined,
                  });
                  toast.success(result.message || "Project created.");
                  setCreating(false);
                } catch (error) {
                  toast.error("Could not create project", {
                    description: message(error),
                  });
                }
              }}
            />
          </CardContent>
        </Card>
      ) : null}
      <Card>
        <CardHeader>
          <CardTitle>All projects</CardTitle>
          <CardDescription>
            {slug
              ? `Projects belonging to /${slug}.`
              : "Loading selected organization…"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {org.isLoading || projectsQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 w-full" />
              ))}
            </div>
          ) : org.isError || projectsQuery.isError ? (
            <div className="rounded-lg border border-dashed p-6">
              <p className="font-medium">Could not load projects</p>
              <p className="mt-1 text-sm text-foreground/70">
                {message(org.error ?? projectsQuery.error)}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() =>
                  void (org.isError ? org.refetch() : projectsQuery.refetch())
                }
              >
                Try again
              </Button>
            </div>
          ) : !slug ? (
            <p className="text-sm text-destructive">
              The selected organization has no slug.
            </p>
          ) : projects.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <FolderKanban className="mx-auto size-8 text-foreground/70" />
              <h3 className="mt-3 font-medium">No projects yet</h3>
              <p className="mt-1 text-sm text-foreground/70">
                Create a project to start organizing work.
              </p>
              <Button className="mt-4" onClick={() => setCreating(true)}>
                <Plus /> Create project
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-foreground/70">
                    <th className="p-3">Project</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Team</th>
                    <th className="p-3">Dates</th>
                    <th className="p-3" />
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr
                      key={project.id}
                      className="border-b last:border-0 hover:bg-muted/40"
                    >
                      <td className="p-3">
                        <Link
                          className="font-medium hover:underline"
                          href={`/dashboard/projects/${project.id}`}
                        >
                          {project.name}
                        </Link>
                        <p className="mt-1 max-w-xs truncate text-xs text-foreground/70">
                          {project.description || "No description"}
                        </p>
                      </td>
                      <td className="p-3">
                        <Status value={project.status} />
                      </td>
                      <td className="p-3">
                        {project.team?.name ?? "Unassigned"}
                      </td>
                      <td className="p-3 text-xs text-foreground/70">
                        {project.startDate
                          ? new Date(project.startDate).toLocaleDateString()
                          : "—"}
                        {project.endDate
                          ? ` – ${new Date(project.endDate).toLocaleDateString()}`
                          : ""}
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          render={
                            <Link href={`/dashboard/projects/${project.id}`} />
                          }
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

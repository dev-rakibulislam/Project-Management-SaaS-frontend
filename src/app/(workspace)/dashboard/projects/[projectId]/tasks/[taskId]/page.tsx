"use client";

import { useQueries } from "@tanstack/react-query";
import { ArrowLeft, UserRound } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { getOrganizationMembersBySlug } from "@/api/membership.api";
import { TaskAttachmentUpload } from "@/components/tasks/task-attachment-upload";
import { TaskComments } from "@/components/tasks/task-comments";
import {
  TaskDeleteButton,
  TaskPrioritySelector,
  TaskStatusSelector,
} from "@/components/tasks/task-management-controls";
import { TaskUpdateForm } from "@/components/tasks/task-update-form";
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
  useAssignTask,
  useOrganization,
  useProject,
  useSprints,
  useTaskFromProjectTaskList,
  useUpdateTask,
} from "@/hooks";
import {
  membershipQueryKeys,
  useOrganizationMembersBySlug,
} from "@/hooks/membership.hook";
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

export default function TaskDetailsPage() {
  const { projectId, taskId } = useParams<{
    projectId: string;
    taskId: string;
  }>();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState("");
  const { activeOrganizationId } = useActiveOrganizationId();
  const organizationQuery = useOrganization(activeOrganizationId ?? "");
  const slug = organizationQuery.data?.data.slug ?? "";
  const projectQuery = useProject(slug, projectId);
  const taskQuery = useTaskFromProjectTaskList(slug, projectId, taskId);
  const sprintsQuery = useSprints(slug, projectId);
  const updateTask = useUpdateTask(slug, projectId, taskId);
  const assignTask = useAssignTask(slug, projectId, taskId);
  const firstMembersQuery = useOrganizationMembersBySlug(slug, {
    page: 1,
    limit: 100,
  });
  const memberPageCount = firstMembersQuery.data?.metaData?.totalPages ?? 0;
  const memberPages = useQueries({
    queries: Array.from({ length: memberPageCount }, (_, index) => {
      const page = index + 1;
      const params = { page, limit: 100 };
      return {
        queryKey: membershipQueryKeys.membersList(slug, params),
        queryFn: () => getOrganizationMembersBySlug(slug, params),
        enabled: Boolean(slug),
        retry: false,
      };
    }),
  });
  const task = taskQuery.data;
  const project = projectQuery.data?.data;
  const sprints = sprintsQuery.data?.data ?? [];
  const members = memberPages.flatMap(
    (query) =>
      query.data?.data.filter((member) => member.status === "ACTIVE") ?? [],
  );
  const membersLoading =
    firstMembersQuery.isLoading || memberPages.some((query) => query.isLoading);
  const memberError =
    firstMembersQuery.error ??
    memberPages.find((query) => query.isError)?.error;
  const currentAssignee = task?.assigneeId
    ? members.find((member) => member.userId === task.assigneeId)
    : null;
  const currentAssigneeName = task?.assigneeId
    ? currentAssignee?.user?.name ||
      currentAssignee?.user?.email ||
      task.assigneeId
    : "Unassigned";

  if (!activeOrganizationId) {
    return (
      <Card>
        <CardContent className="p-8">
          <p className="font-medium">No organization selected</p>
          <p className="mt-1 text-sm text-foreground/70">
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
    taskQuery.isLoading
  ) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-52 w-full" />
      </div>
    );
  }

  if (organizationQuery.isError || projectQuery.isError || taskQuery.isError) {
    const error =
      organizationQuery.error ?? projectQuery.error ?? taskQuery.error;
    return (
      <Card>
        <CardContent className="p-8">
          <p className="font-medium">Could not load task details</p>
          <p className="mt-1 text-sm text-foreground/70">
            {errorMessage(error)}
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              if (organizationQuery.isError) void organizationQuery.refetch();
              else if (projectQuery.isError) void projectQuery.refetch();
              else void taskQuery.refetch();
            }}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!task || !project) {
    return (
      <Card>
        <CardContent className="p-8">
          <p className="font-medium">Task not found</p>
          <p className="mt-1 text-sm text-foreground/70">
            This task may have been deleted or may not belong to this project.
          </p>
          <Button
            className="mt-4"
            variant="outline"
            render={<Link href={`/dashboard/projects/${projectId}`} />}
          >
            Back to project
          </Button>
        </CardContent>
      </Card>
    );
  }

  const saveTask = async (
    payload: Parameters<typeof updateTask.mutateAsync>[0],
  ) => {
    try {
      const result = await updateTask.mutateAsync(payload);
      toast.success(result.message || "Task updated.");
      setEditing(false);
    } catch (error) {
      toast.error("Could not update task", {
        description: errorMessage(error),
      });
    }
  };

  const saveAssignee = async () => {
    if (!selectedAssigneeId || selectedAssigneeId === task.assigneeId) return;
    try {
      const result = await assignTask.mutateAsync({
        assigneeId: selectedAssigneeId,
      });
      toast.success(result.message || "Task assigned.");
    } catch (error) {
      toast.error("Could not assign task", {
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
            {task.title}
          </h2>
          <p className="mt-1 text-sm text-foreground/70">Task details</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setEditing((value) => !value)}
          >
            {editing ? "Cancel edit" : "Edit task"}
          </Button>
          <TaskDeleteButton
            slug={slug}
            projectId={projectId}
            taskId={task.id}
            taskTitle={task.title}
            onDeleted={() => router.push(`/dashboard/projects/${project.id}`)}
          />
        </div>
      </div>

      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit task</CardTitle>
            <CardDescription>
              Update the fields supported by the task update endpoint.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sprintsQuery.isError ? (
              <p className="mb-4 text-sm text-destructive">
                Could not load project sprints:{" "}
                {errorMessage(sprintsQuery.error)}
              </p>
            ) : null}
            <TaskUpdateForm
              key={task.id}
              task={task}
              sprints={sprints}
              isPending={updateTask.isPending}
              onCancel={() => setEditing(false)}
              onSubmit={saveTask}
            />
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Task information</CardTitle>
            <CardDescription>
              Fields returned by the project task listing endpoint.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Status
                </p>
                <div className="mt-2">
                  <TaskStatusSelector
                    slug={slug}
                    projectId={projectId}
                    taskId={task.id}
                    status={task.status}
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Priority
                </p>
                <div className="mt-2">
                  <TaskPrioritySelector
                    slug={slug}
                    projectId={projectId}
                    taskId={task.id}
                    priority={task.priority}
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Due date
                </p>
                <p className="mt-1 text-sm">{displayDate(task.dueDate)}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Sprint
                </p>
                <p className="mt-1 text-sm">
                  Not provided by the task listing response
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-foreground/70">
                Description
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm">
                {task.description || "No description provided."}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Created
                </p>
                <p className="mt-1 text-sm">
                  {new Date(task.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-foreground/70">
                  Updated
                </p>
                <p className="mt-1 text-sm">
                  {new Date(task.updatedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assignee</CardTitle>
            <CardDescription>
              Assign this task to an active member of the selected organization.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-md border p-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-muted">
                <UserRound className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-foreground/70">
                  Currently assigned to
                </p>
                <p className="truncate text-sm font-medium">
                  {currentAssigneeName}
                </p>
              </div>
            </div>
            {memberError ? (
              <div className="space-y-2">
                <p className="text-sm text-destructive">
                  Could not load organization members:{" "}
                  {errorMessage(memberError)}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void firstMembersQuery.refetch()}
                >
                  Retry members
                </Button>
              </div>
            ) : (
              <>
                <select
                  aria-label="Select task assignee"
                  value={selectedAssigneeId || task.assigneeId || ""}
                  onChange={(event) =>
                    setSelectedAssigneeId(event.target.value)
                  }
                  disabled={membersLoading || assignTask.isPending}
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                >
                  <option value="">Select an active member</option>
                  {task.assigneeId && !currentAssignee ? (
                    <option value={task.assigneeId}>
                      Current assignee (not in active member list)
                    </option>
                  ) : null}
                  {members.map((member) => (
                    <option key={member.userId} value={member.userId}>
                      {member.user?.name || member.user?.email || member.userId}
                    </option>
                  ))}
                </select>
                <Button
                  onClick={() => void saveAssignee()}
                  disabled={
                    membersLoading ||
                    assignTask.isPending ||
                    !selectedAssigneeId ||
                    selectedAssigneeId === task.assigneeId ||
                    !members.some(
                      (member) => member.userId === selectedAssigneeId,
                    )
                  }
                >
                  {assignTask.isPending ? "Assigning…" : "Assign task"}
                </Button>
                <p className="text-xs text-foreground/70">
                  The backend requires an active organization member and does
                  not provide an unassign operation.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <TaskComments slug={slug} projectId={projectId} taskId={task.id} />
      <TaskAttachmentUpload
        slug={slug}
        projectId={projectId}
        taskId={task.id}
      />
    </div>
  );
}

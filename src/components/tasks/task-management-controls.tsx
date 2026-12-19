"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  CHANGEABLE_TASK_PRIORITIES,
  CHANGEABLE_TASK_STATUSES,
  type ChangeableTaskPriority,
  type ChangeableTaskStatus,
} from "@/api/task.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import {
  useChangeTaskPriority,
  useChangeTaskStatus,
  useDeleteTask,
} from "@/hooks";

function errorMessage(error: unknown) {
  const value = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return value.response?._data?.message ?? value.message ?? "Please try again.";
}

function statusStyle(status: string) {
  switch (status) {
    case "IN_PROGRESS":
      return "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100";
    case "IN_REVIEW":
      return "border-violet-300 bg-violet-50 text-violet-900 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-100";
    case "DONE":
      return "border-green-300 bg-green-50 text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-100";
    case "CANCELLED":
      return "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100";
    default:
      return "border-border bg-muted text-foreground";
  }
}

function priorityStyle(priority: string) {
  switch (priority) {
    case "LOW":
      return "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100";
    case "MEDIUM":
      return "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100";
    case "HIGH":
      return "border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-100";
    case "URGENT":
      return "border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100";
    default:
      return "border-border bg-muted text-foreground";
  }
}

export function TaskStatusSelector({
  slug,
  projectId,
  taskId,
  status,
  compact = false,
}: {
  slug: string;
  projectId: string;
  taskId: string;
  status: string;
  compact?: boolean;
}) {
  const mutation = useChangeTaskStatus(slug, projectId, taskId);
  const isSupportedForChange = CHANGEABLE_TASK_STATUSES.some(
    (value) => value === status,
  );

  const changeStatus = async (nextStatus: ChangeableTaskStatus) => {
    if (nextStatus === status || mutation.isPending) return;
    try {
      const result = await mutation.mutateAsync({ status: nextStatus });
      toast.success(result.message || "Task status updated.");
    } catch (error) {
      toast.error("Could not update task status", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <div className="flex min-w-32 flex-col gap-1">
      <select
        aria-label="Task status"
        value={status}
        onChange={(event) =>
          void changeStatus(event.target.value as ChangeableTaskStatus)
        }
        disabled={mutation.isPending}
        className={`rounded-full border px-2.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${compact ? "h-8 max-w-36" : "h-9 w-full max-w-52"} ${statusStyle(status)}`}
      >
        {!isSupportedForChange ? (
          <option value={status} disabled>
            {status.replaceAll("_", " ")}
          </option>
        ) : null}
        {CHANGEABLE_TASK_STATUSES.map((option) => (
          <option key={option} value={option}>
            {option.replaceAll("_", " ")}
          </option>
        ))}
      </select>
      {mutation.isPending ? (
        <span className="flex items-center gap-1 text-xs text-foreground/70">
          <Spinner className="size-3" /> Updating…
        </span>
      ) : null}
    </div>
  );
}

export function TaskPrioritySelector({
  slug,
  projectId,
  taskId,
  priority,
  compact = false,
}: {
  slug: string;
  projectId: string;
  taskId: string;
  priority: string;
  compact?: boolean;
}) {
  const mutation = useChangeTaskPriority(slug, projectId, taskId);
  const isSupportedForChange = CHANGEABLE_TASK_PRIORITIES.some(
    (value) => value === priority,
  );

  const changePriority = async (nextPriority: ChangeableTaskPriority) => {
    if (nextPriority === priority || mutation.isPending) return;
    try {
      const result = await mutation.mutateAsync({ priority: nextPriority });
      toast.success(result.message || "Task priority updated.");
    } catch (error) {
      toast.error("Could not update task priority", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <div className="flex min-w-24 flex-col gap-1">
      <select
        aria-label="Task priority"
        value={priority}
        onChange={(event) =>
          void changePriority(event.target.value as ChangeableTaskPriority)
        }
        disabled={mutation.isPending}
        className={`rounded-full border px-2.5 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${compact ? "h-8 max-w-28" : "h-9 w-full max-w-40"} ${priorityStyle(priority)}`}
      >
        {!isSupportedForChange ? (
          <option value={priority} disabled>
            {priority}
          </option>
        ) : null}
        {CHANGEABLE_TASK_PRIORITIES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {mutation.isPending ? (
        <span className="flex items-center gap-1 text-xs text-foreground/70">
          <Spinner className="size-3" /> Updating…
        </span>
      ) : null}
    </div>
  );
}

export function TaskDeleteButton({
  slug,
  projectId,
  taskId,
  taskTitle,
  onDeleted,
  compact = false,
}: {
  slug: string;
  projectId: string;
  taskId: string;
  taskTitle: string;
  onDeleted?: () => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const mutation = useDeleteTask(slug, projectId);

  const confirmDelete = async () => {
    if (mutation.isPending) return;
    try {
      const result = await mutation.mutateAsync(taskId);
      toast.success(result.message || "Task deleted.");
      setOpen(false);
      onDeleted?.();
    } catch (error) {
      toast.error("Could not delete task", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        size={compact ? "icon-sm" : "default"}
        onClick={() => setOpen(true)}
        disabled={mutation.isPending}
        aria-label={`Delete ${taskTitle}`}
      >
        <Trash2 />
        {!compact ? "Delete" : null}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => !mutation.isPending && setOpen(nextOpen)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete task?</DialogTitle>
            <DialogDescription>
              Delete “{taskTitle}”? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {mutation.error ? (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(mutation.error)}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void confirmDelete()}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Spinner className="size-4" /> Deleting…
                </>
              ) : (
                "Delete task"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

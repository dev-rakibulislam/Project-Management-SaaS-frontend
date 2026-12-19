"use client";

import { useState } from "react";
import type { OrganizationMembership } from "@/api/membership.api";
import type { Sprint } from "@/api/sprint.api";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriority,
  type TaskStatus,
} from "@/api/task.api";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export type TaskFormValues = {
  title: string;
  description: string;
  sprintId: string;
  assigneeId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
};

const initialValues: TaskFormValues = {
  title: "",
  description: "",
  sprintId: "",
  assigneeId: "",
  status: TASK_STATUSES[0],
  priority: TASK_PRIORITIES[1],
  dueDate: "",
};

function memberLabel(member: OrganizationMembership) {
  return member.user?.name || member.user?.email || member.userId;
}

export function TaskForm({
  sprints,
  members,
  membersLoading,
  membersError,
  isPending,
  onCancel,
  onSubmit,
}: {
  sprints: Sprint[];
  members: OrganizationMembership[];
  membersLoading: boolean;
  membersError: string | null;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState(initialValues);
  const [validationError, setValidationError] = useState("");
  const set = (key: keyof TaskFormValues, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const title = values.title.trim();
        if (!title) {
          setValidationError("Task title is required.");
          return;
        }
        if (!values.sprintId) {
          setValidationError("Select a sprint for this task.");
          return;
        }
        setValidationError("");
        void onSubmit({ ...values, title });
      }}
    >
      <Field>
        <FieldLabel htmlFor="task-title">Title</FieldLabel>
        <Input
          id="task-title"
          required
          maxLength={200}
          value={values.title}
          onChange={(event) => set("title", event.target.value)}
          disabled={isPending}
        />
        <p className="text-xs text-foreground/70">Maximum 200 characters.</p>
      </Field>
      <Field>
        <FieldLabel htmlFor="task-description">
          Description (optional)
        </FieldLabel>
        <textarea
          id="task-description"
          maxLength={2000}
          rows={3}
          value={values.description}
          onChange={(event) => set("description", event.target.value)}
          disabled={isPending}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p className="text-xs text-foreground/70">Maximum 2,000 characters.</p>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="task-sprint">Sprint</FieldLabel>
          <select
            id="task-sprint"
            required
            value={values.sprintId}
            onChange={(event) => set("sprintId", event.target.value)}
            disabled={isPending || sprints.length === 0}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Select a sprint</option>
            {sprints.map((sprint) => (
              <option key={sprint.id} value={sprint.id}>
                {sprint.name}
              </option>
            ))}
          </select>
          {sprints.length === 0 ? (
            <p className="text-xs text-foreground/70">
              Create a sprint before adding a task.
            </p>
          ) : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="task-assignee">Assignee (optional)</FieldLabel>
          <select
            id="task-assignee"
            value={values.assigneeId}
            onChange={(event) => set("assigneeId", event.target.value)}
            disabled={isPending || membersLoading}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.userId} value={member.userId}>
                {memberLabel(member)}
              </option>
            ))}
          </select>
          {membersError ? (
            <p className="text-xs text-destructive">{membersError}</p>
          ) : null}
        </Field>
        <Field>
          <FieldLabel htmlFor="task-status">Status</FieldLabel>
          <select
            id="task-status"
            value={values.status}
            onChange={(event) => set("status", event.target.value)}
            disabled={isPending}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="task-priority">Priority</FieldLabel>
          <select
            id="task-priority"
            value={values.priority}
            onChange={(event) => set("priority", event.target.value)}
            disabled={isPending}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="task-due-date">Due date (optional)</FieldLabel>
          <Input
            id="task-due-date"
            type="date"
            value={values.dueDate}
            onChange={(event) => set("dueDate", event.target.value)}
            disabled={isPending}
          />
        </Field>
      </div>
      {validationError ? (
        <p role="alert" className="text-sm text-destructive">
          {validationError}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending || sprints.length === 0}>
          {isPending ? (
            <>
              <Spinner className="size-4" /> Creating...
            </>
          ) : (
            "Create task"
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

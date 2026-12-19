"use client";

import { useState } from "react";
import type { Sprint } from "@/api/sprint.api";
import type { TaskListItem, UpdateTaskPayload } from "@/api/task.api";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

const KEEP_CURRENT_SPRINT = "__keep_current_sprint__";

function dateValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

export function TaskUpdateForm({
  task,
  sprints,
  isPending,
  onCancel,
  onSubmit,
}: {
  task: TaskListItem;
  sprints: Sprint[];
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (payload: UpdateTaskPayload) => Promise<void>;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [sprintId, setSprintId] = useState(KEEP_CURRENT_SPRINT);
  const [dueDate, setDueDate] = useState(dateValue(task.dueDate));
  const [validationError, setValidationError] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
          setValidationError("Task title is required.");
          return;
        }
        setValidationError("");
        void onSubmit({
          title: trimmedTitle,
          description: description.trim() || null,
          sprintId:
            sprintId === KEEP_CURRENT_SPRINT ? undefined : sprintId || null,
          dueDate: dueDate || null,
        });
      }}
    >
      <Field>
        <FieldLabel htmlFor="task-update-title">Title</FieldLabel>
        <Input
          id="task-update-title"
          required
          maxLength={200}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={isPending}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="task-update-description">
          Description (optional)
        </FieldLabel>
        <textarea
          id="task-update-description"
          maxLength={2000}
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={isPending}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="task-update-sprint">Sprint</FieldLabel>
        <select
          id="task-update-sprint"
          value={sprintId}
          onChange={(event) => setSprintId(event.target.value)}
          disabled={isPending}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value={KEEP_CURRENT_SPRINT}>
            Keep current sprint (association not returned)
          </option>
          <option value="">No sprint</option>
          {sprints.map((sprint) => (
            <option key={sprint.id} value={sprint.id}>
              {sprint.name}
            </option>
          ))}
        </select>
      </Field>
      <Field>
        <FieldLabel htmlFor="task-update-due-date">
          Due date (optional)
        </FieldLabel>
        <Input
          id="task-update-due-date"
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          disabled={isPending}
        />
      </Field>
      {validationError ? (
        <p role="alert" className="text-sm text-destructive">
          {validationError}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending || !title.trim()}>
          {isPending ? (
            <>
              <Spinner className="size-4" /> Saving...
            </>
          ) : (
            "Save changes"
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

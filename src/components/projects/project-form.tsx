"use client";

import { useState } from "react";
import type { Project, ProjectStatus } from "@/api/project.api";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

const statuses: ProjectStatus[] = [
  "PLANNING",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
];

export type ProjectFormValues = {
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  teamId: string;
};

function dateValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

export function projectFormValues(project?: Project): ProjectFormValues {
  return {
    name: project?.name ?? "",
    description: project?.description ?? "",
    status: project?.status ?? "PLANNING",
    startDate: dateValue(project?.startDate),
    endDate: dateValue(project?.endDate),
    teamId: project?.teamId ?? "",
  };
}

export function ProjectForm({
  initialValues,
  submitLabel,
  isPending,
  teams,
  onCancel,
  onSubmit,
}: {
  initialValues: ProjectFormValues;
  submitLabel: string;
  isPending: boolean;
  teams: Array<{ id: string; name: string }>;
  onCancel?: () => void;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState(initialValues);
  const [dateError, setDateError] = useState("");
  const set = (key: keyof ProjectFormValues, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (
          values.startDate &&
          values.endDate &&
          values.endDate < values.startDate
        ) {
          setDateError("End date must be on or after the start date.");
          return;
        }
        setDateError("");
        void onSubmit(values);
      }}
    >
      <Field>
        <FieldLabel htmlFor="project-name">Project name</FieldLabel>
        <Input
          id="project-name"
          required
          maxLength={150}
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          disabled={isPending}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="project-description">
          Description (optional)
        </FieldLabel>
        <textarea
          id="project-description"
          maxLength={1000}
          rows={3}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          disabled={isPending}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="project-status">Status</FieldLabel>
          <select
            id="project-status"
            value={values.status}
            onChange={(e) => set("status", e.target.value)}
            disabled={isPending}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="project-team">Team (optional)</FieldLabel>
          <select
            id="project-team"
            value={values.teamId}
            onChange={(e) => set("teamId", e.target.value)}
            disabled={isPending}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            <option value="">No team</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="project-start">Start date (optional)</FieldLabel>
          <Input
            id="project-start"
            type="date"
            value={values.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            disabled={isPending}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="project-end">End date (optional)</FieldLabel>
          <Input
            id="project-end"
            type="date"
            value={values.endDate}
            onChange={(e) => set("endDate", e.target.value)}
            disabled={isPending}
          />
        </Field>
      </div>
      {dateError ? (
        <p role="alert" className="text-sm text-destructive">
          {dateError}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={isPending || !values.name.trim()}>
          {isPending ? (
            <>
              <Spinner className="size-4" /> Saving...
            </>
          ) : (
            submitLabel
          )}
        </Button>
        {onCancel ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}

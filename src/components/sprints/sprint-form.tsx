"use client";

import { useState } from "react";
import type { Sprint, SprintStatus } from "@/api/sprint.api";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

const statuses: SprintStatus[] = [
  "PLANNED",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
];

export type SprintFormValues = {
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: string;
  endDate: string;
};

function dateValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

export function sprintFormValues(sprint?: Sprint): SprintFormValues {
  return {
    name: sprint?.name ?? "",
    goal: sprint?.goal ?? "",
    status: sprint?.status ?? "PLANNED",
    startDate: dateValue(sprint?.startDate),
    endDate: dateValue(sprint?.endDate),
  };
}

export function SprintForm({
  initialValues,
  submitLabel,
  isPending,
  onCancel,
  onSubmit,
}: {
  initialValues: SprintFormValues;
  submitLabel: string;
  isPending: boolean;
  onCancel?: () => void;
  onSubmit: (values: SprintFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState(initialValues);
  const [dateError, setDateError] = useState("");
  const set = (key: keyof SprintFormValues, value: string) =>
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
        <FieldLabel htmlFor="sprint-name">Sprint name</FieldLabel>
        <Input
          id="sprint-name"
          required
          maxLength={150}
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
          disabled={isPending}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="sprint-goal">Goal (optional)</FieldLabel>
        <textarea
          id="sprint-goal"
          maxLength={1000}
          rows={3}
          value={values.goal}
          onChange={(event) => set("goal", event.target.value)}
          disabled={isPending}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="sprint-status">Status</FieldLabel>
          <select
            id="sprint-status"
            value={values.status}
            onChange={(event) => set("status", event.target.value)}
            disabled={isPending}
            className="h-9 rounded-md border bg-background px-3 text-sm"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
        <div className="hidden sm:block" />
        <Field>
          <FieldLabel htmlFor="sprint-start">Start date (optional)</FieldLabel>
          <Input
            id="sprint-start"
            type="date"
            value={values.startDate}
            onChange={(event) => set("startDate", event.target.value)}
            disabled={isPending}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="sprint-end">End date (optional)</FieldLabel>
          <Input
            id="sprint-end"
            type="date"
            value={values.endDate}
            onChange={(event) => set("endDate", event.target.value)}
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

"use client";

import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";
import { z } from "zod";

import type { Team } from "@/api/team.api";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useCreateTeam, useUpdateTeam } from "@/hooks";

const teamSchema = z.object({
  name: z.string().trim().min(1, "Team name is required"),
  description: z.string(),
});

type TeamFormValues = z.infer<typeof teamSchema>;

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

function TeamForm({
  defaultValues,
  isPending,
  submitLabel,
  pendingLabel,
  onCancel,
  onSubmit,
}: {
  defaultValues: TeamFormValues;
  isPending: boolean;
  submitLabel: string;
  pendingLabel: string;
  onCancel?: () => void;
  onSubmit: (value: TeamFormValues) => Promise<void>;
}) {
  const form = useForm({
    defaultValues,
    validators: { onSubmit: teamSchema },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
      className="space-y-4"
    >
      <FieldGroup className="gap-4">
        <form.Field name="name">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Team name</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  placeholder="Engineering"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  disabled={isPending}
                />
                {isInvalid ? (
                  <FieldError errors={field.state.meta.errors} />
                ) : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="description">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  Description{" "}
                  <span className="font-normal text-foreground/70">
                    (optional)
                  </span>
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  placeholder="What this team works on"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  disabled={isPending}
                />
                {isInvalid ? (
                  <FieldError errors={field.state.meta.errors} />
                ) : null}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Spinner className="size-4" />
              {pendingLabel}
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

export function CreateTeamForm({
  slug,
  onSuccess,
  onCancel,
}: {
  slug: string;
  onSuccess?: (team: Team) => void;
  onCancel?: () => void;
}) {
  const { mutateAsync, isPending } = useCreateTeam(slug);

  return (
    <TeamForm
      defaultValues={{ name: "", description: "" }}
      isPending={isPending}
      submitLabel="Create team"
      pendingLabel="Creating..."
      onCancel={onCancel}
      onSubmit={async (value) => {
        try {
          const payload = {
            name: value.name.trim(),
            description: value.description.trim() || undefined,
          };
          const result = await mutateAsync(payload);
          toast.success(result.message || "Team created successfully.");
          onSuccess?.(result.data);
        } catch (error) {
          toast.error("Could not create team", {
            description: getErrorMessage(
              error,
              "Please check the team details and try again.",
            ),
          });
        }
      }}
    />
  );
}

export function EditTeamForm({
  slug,
  team,
  onSuccess,
  onCancel,
}: {
  slug: string;
  team: Team;
  onSuccess?: (team: Team) => void;
  onCancel?: () => void;
}) {
  const { mutateAsync, isPending } = useUpdateTeam(slug, team.id);

  return (
    <TeamForm
      key={team.id}
      defaultValues={{
        name: team.name ?? "",
        description: team.description ?? "",
      }}
      isPending={isPending}
      submitLabel="Save changes"
      pendingLabel="Saving..."
      onCancel={onCancel}
      onSubmit={async (value) => {
        try {
          const payload = {
            name: value.name.trim(),
            description: value.description.trim() || undefined,
          };
          const result = await mutateAsync(payload);
          toast.success(result.message || "Team updated successfully.");
          onSuccess?.(result.data);
        } catch (error) {
          toast.error("Could not update team", {
            description: getErrorMessage(
              error,
              "Please check the team details and try again.",
            ),
          });
        }
      }}
    />
  );
}

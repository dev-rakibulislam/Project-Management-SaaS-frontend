"use client";

import { useForm } from "@tanstack/react-form";
import { toast } from "sonner";

import type { Organization } from "@/api/org.api";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useCreateOrganization } from "@/hooks";
import { createOrganizationSchema } from "@/validation/org.validation";

type ApiError = {
  data?: { message?: string };
  response?: { _data?: { message?: string } };
  message?: string;
};

function getErrorMessage(error: unknown, fallback: string) {
  const err = error as ApiError;
  return (
    err?.data?.message ??
    err?.response?._data?.message ??
    err?.message ??
    fallback
  );
}

type CreateOrganizationFormProps = {
  onSuccess?: (organization: Organization) => void;
  onCancel?: () => void;
};

export function CreateOrganizationForm({
  onSuccess,
  onCancel,
}: CreateOrganizationFormProps) {
  const { mutateAsync: createOrganization, isPending } =
    useCreateOrganization();

  const form = useForm({
    defaultValues: {
      name: "",
    },
    validators: {
      onSubmit: createOrganizationSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const result = await createOrganization({ name: value.name.trim() });
        const created =
          result.data.organization ??
          ({
            id: result.data.organizationId,
            name: value.name.trim(),
            slug: "",
          } satisfies Organization);

        toast.success(result.message || "Organization created successfully.");
        form.reset();
        onSuccess?.(created);
      } catch (error) {
        toast.error("Could not create organization", {
          description: getErrorMessage(
            error,
            "Please check the organization name and try again.",
          ),
        });
      }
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
                <FieldLabel htmlFor={field.name}>Organization name</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  placeholder="Acme Inc"
                  autoComplete="organization"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  disabled={isPending}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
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
              Creating...
            </>
          ) : (
            "Create organization"
          )}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}

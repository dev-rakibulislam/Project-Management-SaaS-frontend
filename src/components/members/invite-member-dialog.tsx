"use client";

import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import {
  ORGANIZATION_MEMBER_ROLES,
  type OrganizationMemberRole,
} from "@/api/membership.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useInviteOrganizationMember } from "@/hooks";

const ROLES = ORGANIZATION_MEMBER_ROLES;

type Role = OrganizationMemberRole;

const inviteMemberSchema = z.object({
  userId: z.string().trim().min(1, "User ID is required"),
  role: z.enum(ROLES, { error: "Role is required" }),
});

type InviteMemberValues = z.infer<typeof inviteMemberSchema>;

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

export function InviteMemberDialog({
  slug,
  onSuccess,
}: {
  slug: string;
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { mutateAsync: inviteMember, isPending } =
    useInviteOrganizationMember(slug);

  const form = useForm({
    defaultValues: {
      userId: "",
      role: "MEMBER" as Role,
    } satisfies InviteMemberValues,
    validators: {
      onSubmit: inviteMemberSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const result = await inviteMember({
          userId: value.userId.trim(),
          role: value.role,
        });
        toast.success(result?.message ?? "Member invited successfully.");
        form.reset();
        setOpen(false);
        onSuccess?.();
      } catch (error) {
        toast.error("Could not invite member", {
          description: getErrorMessage(error, "Failed to invite member."),
        });
      }
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) form.reset();
      }}
    >
      <DialogTrigger render={<Button type="button" />}>
        Invite member
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>
            Add a member to this organization using their user ID and role.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-4">
            <form.Field name="userId">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>User ID</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Enter user ID"
                      aria-invalid={isInvalid}
                    />
                    {isInvalid ? (
                      <FieldError errors={field.state.meta.errors} />
                    ) : null}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="role">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Role</FieldLabel>
                    <select
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) =>
                        field.handleChange(e.target.value as Role)
                      }
                      aria-invalid={isInvalid}
                      className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      <option value="MEMBER">Member</option>
                      <option value="ORG_ADMIN">Organization admin</option>
                    </select>
                    {isInvalid ? (
                      <FieldError errors={field.state.meta.errors} />
                    ) : null}
                  </Field>
                );
              }}
            </form.Field>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Inviting..." : "Invite member"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}

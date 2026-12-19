import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z
    .string({ error: "Organization name is required" })
    .trim()
    .min(1, "Organization name is required")
    .regex(/^[A-Za-z0-9 ]+$/, "Only letters, numbers, and spaces are allowed"),
});

export type CreateOrganizationValues = z.infer<typeof createOrganizationSchema>;

export const updateOrganizationSchema = createOrganizationSchema;
export type UpdateOrganizationValues = CreateOrganizationValues;

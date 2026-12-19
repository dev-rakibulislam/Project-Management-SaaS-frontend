import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createOrganization,
  getMyOrganizations,
  getOrganizationById,
  getOrganizationMembers,
  updateOrganization,
} from "@/api/org.api";
import type { CreateOrganizationValues } from "@/validation/org.validation";

export const organizationsQueryKey = ["organizations", "me"] as const;

export const organizationQueryKey = (id: string) =>
  ["organization", id] as const;

export const organizationMembersQueryKey = (
  orgId: string,
  page: number,
  limit: number,
) => ["organization-members", orgId, { page, limit }] as const;

export function useMyOrganizations() {
  return useQuery({
    queryKey: organizationsQueryKey,
    queryFn: getMyOrganizations,
    retry: false,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrganizationValues) =>
      createOrganization(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
    },
  });
}

export function useOrganization(id: string) {
  return useQuery({
    queryKey: organizationQueryKey(id),
    queryFn: () => getOrganizationById(id),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useUpdateOrganization(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrganizationValues) =>
      updateOrganization(orgId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: organizationsQueryKey }),
        queryClient.invalidateQueries({
          queryKey: organizationQueryKey(orgId),
        }),
      ]);
    },
  });
}

export function useOrganizationMembers(
  orgId: string,
  page: number,
  limit: number,
) {
  return useQuery({
    queryKey: organizationMembersQueryKey(orgId, page, limit),
    queryFn: () => getOrganizationMembers(orgId, { page, limit }),
    enabled: Boolean(orgId),
    retry: false,
    placeholderData: (previousData) => previousData,
  });
}

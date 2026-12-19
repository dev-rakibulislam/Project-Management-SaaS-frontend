import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getOrganizationMemberById,
  getOrganizationMembersBySlug,
  type InviteMemberPayload,
  inviteOrganizationMember,
  type MembershipListParams,
  removeOrganizationMember,
  type UpdateMemberRolePayload,
  type UpdateMemberStatusPayload,
  updateOrganizationMemberRole,
  updateOrganizationMemberStatus,
} from "@/api/membership.api";

export const membershipQueryKeys = {
  all: ["membership"] as const,
  members: (slug: string) =>
    [...membershipQueryKeys.all, "members", slug] as const,
  membersList: (slug: string, params: MembershipListParams = {}) =>
    [...membershipQueryKeys.members(slug), "list", params] as const,
  member: (slug: string, memberId: string) =>
    [...membershipQueryKeys.members(slug), "detail", memberId] as const,
};

export function useOrganizationMembersBySlug(
  slug: string,
  params: MembershipListParams = {},
) {
  const page = params.page;
  const limit = params.limit;

  return useQuery({
    queryKey: membershipQueryKeys.membersList(slug, { page, limit }),
    queryFn: () => getOrganizationMembersBySlug(slug, { page, limit }),
    enabled: Boolean(slug),
    retry: false,
    placeholderData: (previousData) => previousData,
  });
}

export function useOrganizationMember(slug: string, memberId: string) {
  return useQuery({
    queryKey: membershipQueryKeys.member(slug, memberId),
    queryFn: () => getOrganizationMemberById(slug, memberId),
    enabled: Boolean(slug) && Boolean(memberId),
    retry: false,
  });
}

export function useInviteOrganizationMember(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: InviteMemberPayload) =>
      inviteOrganizationMember(slug, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: membershipQueryKeys.members(slug),
      });
    },
  });
}

export function useUpdateOrganizationMemberRole(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: UpdateMemberRolePayload;
    }) => updateOrganizationMemberRole(slug, memberId, payload),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: membershipQueryKeys.members(slug),
        }),
        queryClient.invalidateQueries({
          queryKey: membershipQueryKeys.member(slug, variables.memberId),
        }),
      ]);
    },
  });
}

export function useUpdateOrganizationMemberStatus(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: UpdateMemberStatusPayload;
    }) => updateOrganizationMemberStatus(slug, memberId, payload),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: membershipQueryKeys.members(slug),
        }),
        queryClient.invalidateQueries({
          queryKey: membershipQueryKeys.member(slug, variables.memberId),
        }),
      ]);
    },
  });
}

export function useRemoveOrganizationMember(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberId: string) => removeOrganizationMember(slug, memberId),
    onSuccess: async (_data, memberId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: membershipQueryKeys.members(slug),
        }),
        queryClient.removeQueries({
          queryKey: membershipQueryKeys.member(slug, memberId),
        }),
      ]);
    },
  });
}

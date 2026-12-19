import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  type AddTeamMemberPayload,
  addTeamMember,
  getTeamMemberById,
  getTeamMembers,
  removeTeamMember,
} from "@/api/team-membership.api";

export const teamMembershipQueryKeys = {
  all: ["team-membership"] as const,
  byTeam: (slug: string, teamId: string) =>
    [...teamMembershipQueryKeys.all, slug, teamId] as const,
  list: (slug: string, teamId: string) =>
    [...teamMembershipQueryKeys.byTeam(slug, teamId), "list"] as const,
  detail: (slug: string, teamId: string, teamMemberId: string) =>
    [
      ...teamMembershipQueryKeys.byTeam(slug, teamId),
      "detail",
      teamMemberId,
    ] as const,
};

export function useTeamMembers(slug: string, teamId: string) {
  return useQuery({
    queryKey: teamMembershipQueryKeys.list(slug, teamId),
    queryFn: () => getTeamMembers(slug, teamId),
    enabled: Boolean(slug) && Boolean(teamId),
    retry: false,
  });
}

export function useTeamMember(
  slug: string,
  teamId: string,
  teamMemberId: string,
) {
  return useQuery({
    queryKey: teamMembershipQueryKeys.detail(slug, teamId, teamMemberId),
    queryFn: () => getTeamMemberById(slug, teamId, teamMemberId),
    enabled: Boolean(slug) && Boolean(teamId) && Boolean(teamMemberId),
    retry: false,
  });
}

export function useAddTeamMember(slug: string, teamId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddTeamMemberPayload) =>
      addTeamMember(slug, teamId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: teamMembershipQueryKeys.list(slug, teamId),
      });
    },
  });
}

export function useRemoveTeamMember(slug: string, teamId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teamMemberId: string) =>
      removeTeamMember(slug, teamId, teamMemberId),
    onSuccess: async (_data, teamMemberId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: teamMembershipQueryKeys.list(slug, teamId),
        }),
        queryClient.removeQueries({
          queryKey: teamMembershipQueryKeys.detail(slug, teamId, teamMemberId),
        }),
      ]);
    },
  });
}

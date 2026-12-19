import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  type CreateTeamPayload,
  createTeam,
  deleteTeam,
  getTeamById,
  getTeams,
  type UpdateTeamPayload,
  updateTeam,
} from "@/api/team.api";

export const teamQueryKeys = {
  all: ["teams"] as const,
  byOrg: (slug: string) => [...teamQueryKeys.all, "org", slug] as const,
  list: (slug: string) => [...teamQueryKeys.byOrg(slug), "list"] as const,
  detail: (slug: string, teamId: string) =>
    [...teamQueryKeys.byOrg(slug), "detail", teamId] as const,
};

export function useTeams(slug: string) {
  return useQuery({
    queryKey: teamQueryKeys.list(slug),
    queryFn: () => getTeams(slug),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function useTeam(slug: string, teamId: string) {
  return useQuery({
    queryKey: teamQueryKeys.detail(slug, teamId),
    queryFn: () => getTeamById(slug, teamId),
    enabled: Boolean(slug) && Boolean(teamId),
    retry: false,
  });
}

export function useCreateTeam(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTeamPayload) => createTeam(slug, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: teamQueryKeys.list(slug),
      });
    },
  });
}

export function useUpdateTeam(slug: string, teamId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateTeamPayload) =>
      updateTeam(slug, teamId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: teamQueryKeys.list(slug),
        }),
        queryClient.invalidateQueries({
          queryKey: teamQueryKeys.detail(slug, teamId),
        }),
      ]);
    },
  });
}

export function useDeleteTeam(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teamId: string) => deleteTeam(slug, teamId),
    onSuccess: async (_data, teamId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: teamQueryKeys.list(slug),
        }),
        queryClient.removeQueries({
          queryKey: teamQueryKeys.detail(slug, teamId),
        }),
      ]);
    },
  });
}

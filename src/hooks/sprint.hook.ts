import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CreateSprintPayload,
  createSprint,
  deleteSprint,
  getSprintById,
  getSprints,
  type UpdateSprintPayload,
  updateSprint,
} from "@/api/sprint.api";

export const sprintQueryKeys = {
  all: ["sprints"] as const,
  byProject: (slug: string, projectId: string) =>
    [...sprintQueryKeys.all, "org", slug, "project", projectId] as const,
  list: (slug: string, projectId: string) =>
    [...sprintQueryKeys.byProject(slug, projectId), "list"] as const,
  details: (slug: string, projectId: string) =>
    [...sprintQueryKeys.byProject(slug, projectId), "detail"] as const,
  detail: (slug: string, projectId: string, sprintId: string) =>
    [...sprintQueryKeys.details(slug, projectId), sprintId] as const,
};

export function useSprints(slug: string, projectId: string) {
  return useQuery({
    queryKey: sprintQueryKeys.list(slug, projectId),
    queryFn: () => getSprints(slug, projectId),
    enabled: Boolean(slug) && Boolean(projectId),
    retry: false,
  });
}

export function useSprint(slug: string, projectId: string, sprintId: string) {
  return useQuery({
    queryKey: sprintQueryKeys.detail(slug, projectId, sprintId),
    queryFn: () => getSprintById(slug, projectId, sprintId),
    enabled: Boolean(slug) && Boolean(projectId) && Boolean(sprintId),
    retry: false,
  });
}

export function useCreateSprint(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSprintPayload) =>
      createSprint(slug, projectId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: sprintQueryKeys.list(slug, projectId),
      });
    },
  });
}

export function useUpdateSprint(
  slug: string,
  projectId: string,
  sprintId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateSprintPayload) =>
      updateSprint(slug, projectId, sprintId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: sprintQueryKeys.list(slug, projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: sprintQueryKeys.detail(slug, projectId, sprintId),
        }),
      ]);
    },
  });
}

export function useDeleteSprint(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sprintId: string) => deleteSprint(slug, projectId, sprintId),
    onSuccess: async (_data, sprintId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: sprintQueryKeys.list(slug, projectId),
        }),
        queryClient.removeQueries({
          queryKey: sprintQueryKeys.detail(slug, projectId, sprintId),
        }),
      ]);
    },
  });
}

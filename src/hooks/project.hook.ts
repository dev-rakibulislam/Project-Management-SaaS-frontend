import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignProjectTeam,
  type AssignProjectTeamPayload,
  createProject,
  type CreateProjectPayload,
  deleteProject,
  getProjectById,
  getProjects,
  type ProjectListParams,
  updateProject,
  type UpdateProjectPayload,
} from "@/api/project.api";

export const projectQueryKeys = {
  all: ["projects"] as const,
  byOrg: (slug: string) => [...projectQueryKeys.all, "org", slug] as const,
  lists: (slug: string) => [...projectQueryKeys.byOrg(slug), "list"] as const,
  list: (slug: string, params: ProjectListParams = {}) =>
    [...projectQueryKeys.lists(slug), params] as const,
  details: (slug: string) => [...projectQueryKeys.byOrg(slug), "detail"] as const,
  detail: (slug: string, projectId: string) =>
    [...projectQueryKeys.details(slug), projectId] as const,
};

export function useProjects(slug: string, params: ProjectListParams = {}) {
  return useQuery({
    queryKey: projectQueryKeys.list(slug, params),
    queryFn: () => getProjects(slug, params),
    enabled: Boolean(slug),
    retry: false,
  });
}

export function useProject(slug: string, projectId: string) {
  return useQuery({
    queryKey: projectQueryKeys.detail(slug, projectId),
    queryFn: () => getProjectById(slug, projectId),
    enabled: Boolean(slug) && Boolean(projectId),
    retry: false,
  });
}

export function useCreateProject(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => createProject(slug, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists(slug) });
    },
  });
}

export function useUpdateProject(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProjectPayload) =>
      updateProject(slug, projectId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists(slug) }),
        queryClient.invalidateQueries({
          queryKey: projectQueryKeys.detail(slug, projectId),
        }),
      ]);
    },
  });
}

export function useDeleteProject(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) => deleteProject(slug, projectId),
    onSuccess: async (_data, projectId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists(slug) }),
        queryClient.removeQueries({
          queryKey: projectQueryKeys.detail(slug, projectId),
        }),
      ]);
    },
  });
}

export function useAssignProjectTeam(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignProjectTeamPayload) =>
      assignProjectTeam(slug, projectId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists(slug) }),
        queryClient.invalidateQueries({
          queryKey: projectQueryKeys.detail(slug, projectId),
        }),
      ]);
    },
  });
}

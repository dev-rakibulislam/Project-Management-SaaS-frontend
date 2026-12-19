import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  assignTask,
  type AssignTaskPayload,
  changeTaskPriority,
  type ChangeTaskPriorityPayload,
  changeTaskStatus,
  type ChangeTaskStatusPayload,
  createTask,
  type CreateTaskPayload,
  deleteTask,
  getTasks,
  type TaskListParams,
  updateTask,
  type UpdateTaskPayload,
} from "@/api/task.api";

export const taskQueryKeys = {
  all: ["tasks"] as const,
  byProject: (slug: string, projectId: string) =>
    [...taskQueryKeys.all, "org", slug, "project", projectId] as const,
  lists: (slug: string, projectId: string) =>
    [...taskQueryKeys.byProject(slug, projectId), "list"] as const,
  list: (slug: string, projectId: string, params: TaskListParams = {}) =>
    [...taskQueryKeys.lists(slug, projectId), params] as const,
};

export function useTasks(
  slug: string,
  projectId: string,
  params: TaskListParams = {},
) {
  return useQuery({
    queryKey: taskQueryKeys.list(slug, projectId, params),
    queryFn: () => getTasks(slug, projectId, params),
    enabled: Boolean(slug) && Boolean(projectId),
    retry: false,
  });
}

export function useCreateTask(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) =>
      createTask(slug, projectId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskQueryKeys.lists(slug, projectId),
      });
    },
  });
}

export function useUpdateTask(slug: string, projectId: string, taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateTaskPayload) =>
      updateTask(slug, projectId, taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskQueryKeys.lists(slug, projectId),
      });
    },
  });
}

export function useAssignTask(slug: string, projectId: string, taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignTaskPayload) =>
      assignTask(slug, projectId, taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskQueryKeys.lists(slug, projectId),
      });
    },
  });
}

export function useChangeTaskStatus(
  slug: string,
  projectId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangeTaskStatusPayload) =>
      changeTaskStatus(slug, projectId, taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskQueryKeys.lists(slug, projectId),
      });
    },
  });
}

export function useChangeTaskPriority(
  slug: string,
  projectId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangeTaskPriorityPayload) =>
      changeTaskPriority(slug, projectId, taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskQueryKeys.lists(slug, projectId),
      });
    },
  });
}

export function useDeleteTask(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => deleteTask(slug, projectId, taskId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: taskQueryKeys.lists(slug, projectId),
      });
    },
  });
}

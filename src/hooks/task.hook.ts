import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type AssignTaskPayload,
  assignTask,
  type ChangeTaskPriorityPayload,
  type ChangeTaskStatusPayload,
  type CreateTaskPayload,
  changeTaskPriority,
  changeTaskStatus,
  createTask,
  deleteTask,
  getTasks,
  type TaskListItem,
  type TaskListMeta,
  type TaskListParams,
  type UpdateTaskPayload,
  updateTask,
} from "@/api/task.api";

export const taskQueryKeys = {
  all: ["tasks"] as const,
  byProject: (slug: string, projectId: string) =>
    [...taskQueryKeys.all, "org", slug, "project", projectId] as const,
  lists: (slug: string, projectId: string) =>
    [...taskQueryKeys.byProject(slug, projectId), "list"] as const,
  list: (slug: string, projectId: string, params: TaskListParams = {}) =>
    [...taskQueryKeys.lists(slug, projectId), params] as const,
  details: (slug: string, projectId: string) =>
    [...taskQueryKeys.byProject(slug, projectId), "detail"] as const,
  detail: (slug: string, projectId: string, taskId: string) =>
    [...taskQueryKeys.details(slug, projectId), taskId] as const,
};

export function useTaskFromProjectTaskList(
  slug: string,
  projectId: string,
  taskId: string,
) {
  return useQuery({
    queryKey: taskQueryKeys.detail(slug, projectId, taskId),
    queryFn: async (): Promise<TaskListItem | null> => {
      const pageSize = 100;
      const firstPage = await getTasks(slug, projectId, {
        page: 1,
        limit: pageSize,
      });
      const firstMatch = firstPage.data.find((task) => task.id === taskId);
      if (firstMatch) return firstMatch;

      const totalPages = firstPage.metaData?.totalPages ?? 1;
      for (let page = 2; page <= totalPages; page += 1) {
        const result = await getTasks(slug, projectId, {
          page,
          limit: pageSize,
        });
        const match = result.data.find((task) => task.id === taskId);
        if (match) return match;
      }
      return null;
    },
    enabled: Boolean(slug) && Boolean(projectId) && Boolean(taskId),
    retry: false,
  });
}

function updateTaskDetailCache(
  queryClient: ReturnType<typeof useQueryClient>,
  slug: string,
  projectId: string,
  taskId: string,
  patch: Partial<TaskListItem>,
) {
  queryClient.setQueryData<TaskListItem | null>(
    taskQueryKeys.detail(slug, projectId, taskId),
    (previous) => (previous ? { ...previous, ...patch } : previous),
  );
}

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
    onSuccess: async (result) => {
      updateTaskDetailCache(queryClient, slug, projectId, taskId, {
        title: result.data.title,
        description: result.data.description,
        dueDate: result.data.dueDate,
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.lists(slug, projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.detail(slug, projectId, taskId),
        }),
      ]);
    },
  });
}

export function useAssignTask(slug: string, projectId: string, taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignTaskPayload) =>
      assignTask(slug, projectId, taskId, payload),
    onSuccess: async (result) => {
      updateTaskDetailCache(queryClient, slug, projectId, taskId, {
        assigneeId: result.data.assigneeId,
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.lists(slug, projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.detail(slug, projectId, taskId),
        }),
      ]);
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
    onSuccess: async (result) => {
      updateTaskDetailCache(queryClient, slug, projectId, taskId, {
        status: result.data.status,
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.lists(slug, projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.detail(slug, projectId, taskId),
        }),
      ]);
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
    onSuccess: async (result) => {
      updateTaskDetailCache(queryClient, slug, projectId, taskId, {
        priority: result.data.priority,
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.lists(slug, projectId),
        }),
        queryClient.invalidateQueries({
          queryKey: taskQueryKeys.detail(slug, projectId, taskId),
        }),
      ]);
    },
  });
}

export function useDeleteTask(slug: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => deleteTask(slug, projectId, taskId),
    onSuccess: async (_result, taskId) => {
      type TaskListCache = {
        data: TaskListItem[];
        metaData?: TaskListMeta;
      };
      const listFilter = { queryKey: taskQueryKeys.lists(slug, projectId) };
      const cachedLists = queryClient.getQueriesData<TaskListCache>(listFilter);
      const taskWasCached = cachedLists.some(([_, value]) =>
        value?.data.some((task) => task.id === taskId),
      );
      queryClient.setQueriesData<TaskListCache>(listFilter, (previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          data: previous.data.filter((task) => task.id !== taskId),
          metaData:
            previous.metaData && taskWasCached
              ? {
                  ...previous.metaData,
                  total: Math.max(0, previous.metaData.total - 1),
                  totalPages: Math.ceil(
                    Math.max(0, previous.metaData.total - 1) /
                      previous.metaData.limit,
                  ),
                }
              : previous.metaData,
        };
      });
      await Promise.all([
        queryClient.invalidateQueries(listFilter),
        queryClient.removeQueries({
          queryKey: taskQueryKeys.detail(slug, projectId, taskId),
        }),
      ]);
    },
  });
}

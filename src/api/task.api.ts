import apiClient from "@/lib/apiClient";

export const TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "CANCELLED",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

/** The priority change endpoint does not accept URGENT, while creation does. */
export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export const CHANGEABLE_TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "DONE",
  "CANCELLED",
] as const;
export type ChangeableTaskStatus = (typeof CHANGEABLE_TASK_STATUSES)[number];
export const CHANGEABLE_TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type ChangeableTaskPriority =
  (typeof CHANGEABLE_TASK_PRIORITIES)[number];

/** Date inputs are serialized to ISO 8601 by JSON; response dates are ISO strings. */
export type TaskDateInput = string | Date;

export type Task = {
  id: string;
  title: string;
  description: string | null;
  organizationId: string;
  projectId: string;
  sprintId: string | null;
  assigneeId: string | null;
  createdById: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Fields selected by the project task listing controller. */
export type TaskListItem = Pick<
  Task,
  | "id"
  | "title"
  | "description"
  | "status"
  | "priority"
  | "dueDate"
  | "assigneeId"
  | "createdAt"
  | "updatedAt"
>;

export type TaskListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  metaData?: TaskListMeta;
};

export type TaskListParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "createdAt" | "updatedAt" | "title";
  sortOrder?: "asc" | "desc";
};

export type CreateTaskPayload = {
  title: string;
  description?: string;
  sprintId: string;
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: TaskDateInput;
};

export type UpdateTaskPayload = {
  title?: string;
  description?: string | null;
  sprintId?: string | null;
  dueDate?: TaskDateInput | null;
};

export type AssignTaskPayload = {
  assigneeId: string;
};

export type ChangeTaskStatusPayload = {
  status: ChangeableTaskStatus;
};

export type ChangeTaskPriorityPayload = {
  priority: ChangeableTaskPriority;
};

export function createTask(
  slug: string,
  projectId: string,
  payload: CreateTaskPayload,
) {
  return apiClient<ApiResponse<Task>>(
    `/task/${slug}/projects/${projectId}/tasks`,
    { method: "POST", body: payload },
  );
}

export function getTasks(
  slug: string,
  projectId: string,
  params: TaskListParams = {},
) {
  return apiClient<ApiResponse<TaskListItem[]>>(
    `/task/${slug}/projects/${projectId}/tasks`,
    { params },
  );
}

export function updateTask(
  slug: string,
  projectId: string,
  taskId: string,
  payload: UpdateTaskPayload,
) {
  return apiClient<ApiResponse<Task>>(
    `/task/${slug}/projects/${projectId}/tasks/${taskId}`,
    { method: "PATCH", body: payload },
  );
}

export function assignTask(
  slug: string,
  projectId: string,
  taskId: string,
  payload: AssignTaskPayload,
) {
  return apiClient<ApiResponse<Task>>(
    `/task/${slug}/projects/${projectId}/tasks/${taskId}/assign`,
    { method: "PATCH", body: payload },
  );
}

export function changeTaskStatus(
  slug: string,
  projectId: string,
  taskId: string,
  payload: ChangeTaskStatusPayload,
) {
  return apiClient<ApiResponse<Task>>(
    `/task/${slug}/projects/${projectId}/tasks/${taskId}/status`,
    { method: "PATCH", body: payload },
  );
}

export function changeTaskPriority(
  slug: string,
  projectId: string,
  taskId: string,
  payload: ChangeTaskPriorityPayload,
) {
  return apiClient<ApiResponse<Task>>(
    `/task/${slug}/projects/${projectId}/tasks/${taskId}/priority`,
    { method: "PATCH", body: payload },
  );
}

export function deleteTask(slug: string, projectId: string, taskId: string) {
  return apiClient<ApiResponse<Record<string, never>>>(
    `/task/${slug}/projects/${projectId}/tasks/${taskId}`,
    { method: "DELETE" },
  );
}

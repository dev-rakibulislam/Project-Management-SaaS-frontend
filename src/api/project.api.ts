import apiClient from "@/lib/apiClient";

export type ProjectStatus =
  | "ACTIVE"
  | "CANCELLED"
  | "COMPLETED"
  | "ON_HOLD"
  | "PLANNING";

export type ProjectTeam = {
  id: string;
  name: string;
};

/** Dates are ISO 8601 strings in JSON responses. */
export type Project = {
  id: string;
  name: string;
  description: string | null;
  organizationId: string;
  teamId: string | null;
  status: ProjectStatus;
  startDate: string | null;
  endDate: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  team?: ProjectTeam | null;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  metaData?: ProjectListMeta;
};

export type ProjectListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProjectListParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "createdAt" | "updatedAt" | "name";
  sortOrder?: "asc" | "desc";
};

/** Date inputs accept ISO strings or Date objects; JSON sends dates as ISO strings. */
export type ProjectDateInput = string | Date;

export type CreateProjectPayload = {
  name: string;
  description?: string;
  teamId?: string;
  status?: ProjectStatus;
  startDate?: ProjectDateInput;
  endDate?: ProjectDateInput;
};

export type UpdateProjectPayload = {
  name?: string;
  description?: string | null;
  teamId?: string | null;
  status?: ProjectStatus;
  startDate?: ProjectDateInput;
  endDate?: ProjectDateInput;
};

export type AssignProjectTeamPayload = {
  teamId: string;
};

export function createProject(slug: string, payload: CreateProjectPayload) {
  return apiClient<ApiResponse<Project>>(`/project/${slug}/projects`, {
    method: "POST",
    body: payload,
  });
}

export function assignProjectTeam(
  slug: string,
  projectId: string,
  payload: AssignProjectTeamPayload,
) {
  return apiClient<ApiResponse<Project>>(
    `/project/${slug}/projects/${projectId}/team`,
    { method: "PATCH", body: payload },
  );
}

export function getProjects(slug: string, params: ProjectListParams = {}) {
  return apiClient<ApiResponse<Project[]>>(`/project/${slug}/projects/`, {
    params,
  });
}

export function getProjectById(slug: string, projectId: string) {
  return apiClient<ApiResponse<Project>>(
    `/project/${slug}/projects/${projectId}`,
  );
}

export function updateProject(
  slug: string,
  projectId: string,
  payload: UpdateProjectPayload,
) {
  return apiClient<ApiResponse<Project>>(
    `/project/${slug}/projects/${projectId}`,
    { method: "PATCH", body: payload },
  );
}

export function deleteProject(slug: string, projectId: string) {
  return apiClient<ApiResponse<Record<string, never>>>(
    `/project/${slug}/projects/${projectId}`,
    { method: "DELETE" },
  );
}

import apiClient from "@/lib/apiClient";

export type SprintStatus = "CANCELLED" | "COMPLETED" | "PLANNED" | "ACTIVE";

/** Sprint dates are ISO 8601 strings after JSON serialization. */
export type Sprint = {
  id: string;
  name: string;
  goal: string | null;
  projectId: string;
  status: SprintStatus;
  startDate: string | null;
  endDate: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type SprintDateInput = string | Date;

/** The backend applies createSprintValidation to both POST and PATCH. */
export type CreateSprintPayload = {
  name: string;
  goal?: string;
  status?: SprintStatus;
  startDate?: SprintDateInput;
  endDate?: SprintDateInput;
};

export type UpdateSprintPayload = CreateSprintPayload;

export function createSprint(
  slug: string,
  projectId: string,
  payload: CreateSprintPayload,
) {
  return apiClient<ApiResponse<Sprint>>(
    `/sprint/${slug}/projects/${projectId}/sprints`,
    { method: "POST", body: payload },
  );
}

export function getSprints(slug: string, projectId: string) {
  return apiClient<ApiResponse<Sprint[]>>(
    `/sprint/${slug}/projects/${projectId}/sprints`,
  );
}

export function getSprintById(
  slug: string,
  projectId: string,
  sprintId: string,
) {
  return apiClient<ApiResponse<Sprint>>(
    `/sprint/${slug}/projects/${projectId}/sprints/${sprintId}`,
  );
}

export function updateSprint(
  slug: string,
  projectId: string,
  sprintId: string,
  payload: UpdateSprintPayload,
) {
  return apiClient<ApiResponse<Sprint>>(
    `/sprint/${slug}/projects/${projectId}/sprints/${sprintId}`,
    { method: "PATCH", body: payload },
  );
}

export function deleteSprint(
  slug: string,
  projectId: string,
  sprintId: string,
) {
  return apiClient<ApiResponse<Record<string, never>>>(
    `/sprint/${slug}/projects/${projectId}/sprints/${sprintId}`,
    { method: "DELETE" },
  );
}

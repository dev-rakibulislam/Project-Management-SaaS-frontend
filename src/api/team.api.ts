import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type Team = {
  id: string;
  name: string;
  description?: string | null;
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateTeamPayload = {
  name: string;
  description?: string;
};

export type UpdateTeamPayload = {
  name: string;
  description?: string;
};

export function createTeam(slug: string, payload: CreateTeamPayload) {
  return apiClient<ApiResponse<Team>>(`/team/${slug}/teams`, {
    method: "POST",
    body: payload,
  });
}

export function getTeams(slug: string) {
  return apiClient<ApiResponse<Team[]>>(`/team/${slug}/teams`);
}

export function getTeamById(slug: string, teamId: string) {
  return apiClient<ApiResponse<Team>>(`/team/${slug}/teams/${teamId}`);
}

export function updateTeam(
  slug: string,
  teamId: string,
  payload: UpdateTeamPayload,
) {
  return apiClient<ApiResponse<Team>>(`/team/${slug}/teams/${teamId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteTeam(slug: string, teamId: string) {
  return apiClient<ApiResponse<Team | null>>(`/team/${slug}/teams/${teamId}`, {
    method: "DELETE",
  });
}

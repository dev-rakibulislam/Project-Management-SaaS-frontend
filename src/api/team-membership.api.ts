import type { MembershipUser } from "@/api/membership.api";
import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type TeamMember = {
  id: string;
  teamId?: string;
  membershipId: string;
  createdAt?: string;
  updatedAt?: string;
  membership?: {
    id: string;
    userId: string;
    organizationId?: string;
    role?: string;
    status?: string;
    user?: MembershipUser;
  };
};

export type AddTeamMemberPayload = {
  membershipId: string;
};

export function addTeamMember(
  slug: string,
  teamId: string,
  payload: AddTeamMemberPayload,
) {
  return apiClient<ApiResponse<TeamMember>>(
    `/team-membership/${slug}/teams/${teamId}/member`,
    {
      method: "POST",
      body: payload,
    },
  );
}

export function getTeamMembers(slug: string, teamId: string) {
  return apiClient<ApiResponse<TeamMember[]>>(
    `/team-membership/${slug}/teams/${teamId}/members`,
  );
}

export function getTeamMemberById(
  slug: string,
  teamId: string,
  teamMemberId: string,
) {
  return apiClient<ApiResponse<TeamMember>>(
    `/team-membership/${slug}/teams/${teamId}/members/${teamMemberId}`,
  );
}

export function removeTeamMember(
  slug: string,
  teamId: string,
  teamMemberId: string,
) {
  return apiClient<ApiResponse<TeamMember | null>>(
    `/team-membership/${slug}/teams/${teamId}/members/${teamMemberId}`,
    {
      method: "DELETE",
    },
  );
}

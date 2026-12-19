import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  metaData?: MembershipPaginationMeta;
};

export type MembershipUser = {
  id: string;
  name: string;
  email: string;
};

export type OrganizationMembership = {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  deleteAt?: string | null;
  user?: MembershipUser;
};

export type MembershipPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export const ORGANIZATION_MEMBER_ROLES = ["MEMBER", "ORG_ADMIN"] as const;
export type OrganizationMemberRole = (typeof ORGANIZATION_MEMBER_ROLES)[number];

export const ORGANIZATION_MEMBER_STATUSES = ["ACTIVE", "BLOCK"] as const;
export type OrganizationMemberStatus =
  (typeof ORGANIZATION_MEMBER_STATUSES)[number];

export type PaginatedMembershipResponse = ApiResponse<
  OrganizationMembership[]
> & {
  metaData: MembershipPaginationMeta;
};

export type InviteMemberPayload = {
  userId: string;
  role: OrganizationMemberRole;
};

export type UpdateMemberRolePayload = {
  role: OrganizationMemberRole;
};

export type UpdateMemberStatusPayload = {
  status: OrganizationMemberStatus;
};

export type MembershipListParams = {
  page?: number;
  limit?: number;
};

export function inviteOrganizationMember(
  slug: string,
  payload: InviteMemberPayload,
) {
  return apiClient<ApiResponse<OrganizationMembership>>(
    `/membership/${slug}/invite`,
    {
      method: "POST",
      body: payload,
    },
  );
}

export function getOrganizationMembersBySlug(
  slug: string,
  params: MembershipListParams = {},
) {
  return apiClient<PaginatedMembershipResponse>(`/membership/${slug}/members`, {
    params,
  });
}

export function getOrganizationMemberById(slug: string, memberId: string) {
  return apiClient<ApiResponse<OrganizationMembership>>(
    `/membership/${slug}/members/${memberId}`,
  );
}

export function updateOrganizationMemberRole(
  slug: string,
  memberId: string,
  payload: UpdateMemberRolePayload,
) {
  return apiClient<ApiResponse<OrganizationMembership>>(
    `/membership/${slug}/members/${memberId}/role`,
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export function updateOrganizationMemberStatus(
  slug: string,
  memberId: string,
  payload: UpdateMemberStatusPayload,
) {
  return apiClient<ApiResponse<OrganizationMembership>>(
    `/membership/${slug}/members/${memberId}/status`,
    {
      method: "PATCH",
      body: payload,
    },
  );
}

export function removeOrganizationMember(slug: string, memberId: string) {
  return apiClient<ApiResponse<OrganizationMembership | null>>(
    `/membership/${slug}/members/${memberId}`,
    {
      method: "DELETE",
    },
  );
}

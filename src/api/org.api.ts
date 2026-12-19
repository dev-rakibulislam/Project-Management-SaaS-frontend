import apiClient from "@/lib/apiClient";
import type { CreateOrganizationValues } from "@/validation/org.validation";

export type Organization = {
  id: string;
  name: string;
  slug: string;
};

export type OrganizationDetail = Organization & {
  ownerId?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  _count?: {
    memberships?: number;
  };
};

export type OrganizationMember = {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  deleteAt?: string | null;
  organization?: Organization & {
    ownerId?: string;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
  };
};

export type OrganizationMemberUser = {
  id: string;
  name: string;
  email: string;
};

export type OrganizationMemberRow = {
  id: string;
  userId: string;
  organizationId: string;
  role: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  user?: OrganizationMemberUser;
};

export type PaginatedMembersResponse = {
  members: OrganizationMemberRow[];
  metaData: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export function getMyOrganizations() {
  return apiClient<ApiResponse<Organization[]>>("/organization");
}

export function createOrganization(payload: CreateOrganizationValues) {
  return apiClient<ApiResponse<OrganizationMember>>("/organization", {
    method: "POST",
    body: payload,
  });
}

export function getOrganizationById(id: string) {
  return apiClient<ApiResponse<OrganizationDetail>>(`/organization/${id}`);
}

export function updateOrganization(
  orgId: string,
  payload: CreateOrganizationValues,
) {
  return apiClient<ApiResponse<OrganizationDetail>>(`/organization/${orgId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function getOrganizationMembers(
  orgId: string,
  params: { page?: number; limit?: number },
) {
  return apiClient<ApiResponse<PaginatedMembersResponse>>(
    `/organization/${orgId}/members`,
    { params },
  );
}

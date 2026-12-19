import apiClient from "@/lib/apiClient";

/** Comment mutation responses contain the comment's scalar model fields. */
export type Comment = {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Fields selected by the task comment listing service. */
export type CommentListItem = {
  id: string;
  content: string;
  task: {
    title: string;
    description: string | null;
  };
  taskId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

export type CommentListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  metaData?: CommentListMeta;
};

export type CommentListParams = {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: "createdAt" | "updatedAt" | "content";
  sortOrder?: "asc" | "desc";
};

/** The backend applies this same required-content schema to POST and PATCH. */
export type CreateCommentPayload = {
  content: string;
};

export type UpdateCommentPayload = CreateCommentPayload;

export function createComment(
  slug: string,
  projectId: string,
  taskId: string,
  payload: CreateCommentPayload,
) {
  return apiClient<ApiResponse<Comment>>(
    `/comment/${slug}/projects/${projectId}/tasks/${taskId}/comments`,
    { method: "POST", body: payload },
  );
}

export function getComments(
  slug: string,
  projectId: string,
  taskId: string,
  params: CommentListParams = {},
) {
  return apiClient<ApiResponse<CommentListItem[]>>(
    `/comment/${slug}/projects/${projectId}/tasks/${taskId}/comments`,
    { params },
  );
}

export function updateComment(
  slug: string,
  projectId: string,
  taskId: string,
  commentId: string,
  payload: UpdateCommentPayload,
) {
  return apiClient<ApiResponse<Comment>>(
    `/comment/${slug}/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,
    { method: "PATCH", body: payload },
  );
}

export function deleteComment(
  slug: string,
  projectId: string,
  taskId: string,
  commentId: string,
) {
  return apiClient<ApiResponse<Record<string, never>>>(
    `/comment/${slug}/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,
    { method: "DELETE" },
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CommentListParams,
  type CreateCommentPayload,
  createComment,
  deleteComment,
  getComments,
  type UpdateCommentPayload,
  updateComment,
} from "@/api/comment.api";

export const commentQueryKeys = {
  all: ["comments"] as const,
  byTask: (slug: string, projectId: string, taskId: string) =>
    [
      ...commentQueryKeys.all,
      "org",
      slug,
      "project",
      projectId,
      "task",
      taskId,
    ] as const,
  lists: (slug: string, projectId: string, taskId: string) =>
    [...commentQueryKeys.byTask(slug, projectId, taskId), "list"] as const,
  list: (
    slug: string,
    projectId: string,
    taskId: string,
    params: CommentListParams = {},
  ) => [...commentQueryKeys.lists(slug, projectId, taskId), params] as const,
};

export function useComments(
  slug: string,
  projectId: string,
  taskId: string,
  params: CommentListParams = {},
) {
  return useQuery({
    queryKey: commentQueryKeys.list(slug, projectId, taskId, params),
    queryFn: () => getComments(slug, projectId, taskId, params),
    enabled: Boolean(slug) && Boolean(projectId) && Boolean(taskId),
    retry: false,
  });
}

export function useCreateComment(
  slug: string,
  projectId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCommentPayload) =>
      createComment(slug, projectId, taskId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: commentQueryKeys.lists(slug, projectId, taskId),
      });
    },
  });
}

export function useUpdateComment(
  slug: string,
  projectId: string,
  taskId: string,
  commentId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCommentPayload) =>
      updateComment(slug, projectId, taskId, commentId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: commentQueryKeys.lists(slug, projectId, taskId),
      });
    },
  });
}

export function useDeleteComment(
  slug: string,
  projectId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) =>
      deleteComment(slug, projectId, taskId, commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: commentQueryKeys.lists(slug, projectId, taskId),
      });
    },
  });
}

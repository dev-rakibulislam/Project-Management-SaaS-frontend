import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadTaskAttachment } from "@/api/attachment.api";
import { taskQueryKeys } from "@/hooks/task.hook";

export function useUploadTaskAttachment(
  slug: string,
  projectId: string,
  taskId: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) =>
      uploadTaskAttachment(slug, projectId, taskId, file),
    onSuccess: async () => {
      // The task details are selected from this project task list.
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

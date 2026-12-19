import apiClient from "@/lib/apiClient";

/** Fields persisted and returned by the attachment upload endpoint. */
export type TaskAttachment = {
  id: string;
  fileName: string;
  fileUrl: string;
  publicId: string | null;
  fileType: string | null;
  fileSize: number | null;
  taskId: string;
  uploadedById: string;
  createdAt: string;
};

export type TaskAttachmentUploadResponse = {
  success: boolean;
  message: string;
  data: TaskAttachment;
};

export function uploadTaskAttachment(
  slug: string,
  projectId: string,
  taskId: string,
  file: File,
) {
  const formData = new FormData();
  formData.append("file", file);

  return apiClient<TaskAttachmentUploadResponse>(
    `/attachment/${slug}/projects/${projectId}/tasks/${taskId}/attachments`,
    {
      method: "POST",
      body: formData,
    },
  );
}

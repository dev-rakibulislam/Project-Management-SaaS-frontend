"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import type { TaskAttachment } from "@/api/attachment.api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useUploadTaskAttachment } from "@/hooks/attachment.hook";

function errorMessage(error: unknown) {
  const value = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return value.response?._data?.message ?? value.message ?? "Please try again.";
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function AttachmentInfo({ attachment }: { attachment: TaskAttachment }) {
  return (
    <div className="rounded-md border p-4">
      <p className="text-sm font-medium">Upload complete</p>
      <a
        className="mt-2 block break-all text-sm underline underline-offset-4"
        href={attachment.fileUrl}
        target="_blank"
        rel="noreferrer"
      >
        {attachment.fileName}
      </a>
      <p className="mt-1 text-xs text-foreground/70">
        {attachment.fileSize == null
          ? "File size not provided"
          : formatFileSize(attachment.fileSize)}
        {attachment.fileType ? ` · ${attachment.fileType}` : ""}
        {` · Uploaded ${new Date(attachment.createdAt).toLocaleString()}`}
      </p>
    </div>
  );
}

export function TaskAttachmentUpload({
  slug,
  projectId,
  taskId,
}: {
  slug: string;
  projectId: string;
  taskId: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedAttachment, setUploadedAttachment] =
    useState<TaskAttachment | null>(null);
  const upload = useUploadTaskAttachment(slug, projectId, taskId);

  const submit = async () => {
    if (!selectedFile || upload.isPending) return;
    try {
      const result = await upload.mutateAsync(selectedFile);
      setUploadedAttachment(result.data);
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      toast.success(result.message || "Attachment uploaded.");
    } catch (error) {
      toast.error("Could not upload attachment", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attachment</CardTitle>
        <CardDescription>
          Upload a file to this task. The backend accepts a single file and
          stores it in Cloudinary.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="task-attachment-file">
            Choose a file
          </label>
          <input
            ref={inputRef}
            id="task-attachment-file"
            type="file"
            disabled={upload.isPending}
            onChange={(event) => {
              setUploadedAttachment(null);
              setSelectedFile(event.currentTarget.files?.[0] ?? null);
            }}
            className="block w-full rounded-md border bg-background px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm"
          />
        </div>

        {selectedFile ? (
          <div className="rounded-md border p-3">
            <p className="break-all text-sm font-medium">{selectedFile.name}</p>
            <p className="mt-1 text-xs text-foreground/70">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
        ) : null}

        {upload.isError ? (
          <div role="alert" className="space-y-2">
            <p className="text-sm text-destructive">
              Upload failed: {errorMessage(upload.error)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!selectedFile || upload.isPending}
              onClick={() => void submit()}
            >
              Retry upload
            </Button>
          </div>
        ) : null}

        <Button
          type="button"
          disabled={!selectedFile || upload.isPending}
          onClick={() => void submit()}
        >
          {upload.isPending ? "Uploading…" : "Upload file"}
        </Button>

        {uploadedAttachment ? (
          <AttachmentInfo attachment={uploadedAttachment} />
        ) : null}
      </CardContent>
    </Card>
  );
}

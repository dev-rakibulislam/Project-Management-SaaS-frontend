"use client";

import { MessageSquare, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { CommentListItem } from "@/api/comment.api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  useComments,
  useCreateComment,
  useDeleteComment,
  useGetMe,
  useUpdateComment,
} from "@/hooks";

function errorMessage(error: unknown) {
  const value = error as {
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return value.response?._data?.message ?? value.message ?? "Please try again.";
}

function CommentSkeleton() {
  return (
    <output className="block space-y-4" aria-label="Loading comments">
      {["comment-one", "comment-two"].map((id) => (
        <div key={id} className="space-y-2 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ))}
    </output>
  );
}

function CommentItem({
  comment,
  currentUserId,
  slug,
  projectId,
  taskId,
}: {
  comment: CommentListItem;
  currentUserId: string | undefined;
  slug: string;
  projectId: string;
  taskId: string;
}) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(comment.content);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const update = useUpdateComment(slug, projectId, taskId, comment.id);
  const remove = useDeleteComment(slug, projectId, taskId);
  const isAuthor = Boolean(currentUserId) && comment.userId === currentUserId;
  const author = comment.user.name || comment.user.email;
  const wasEdited = comment.updatedAt !== comment.createdAt;

  const saveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextContent = content.trim();
    if (!nextContent || nextContent.length > 2000 || update.isPending) return;
    try {
      const result = await update.mutateAsync({ content: nextContent });
      toast.success(result.message || "Comment updated.");
      setEditing(false);
    } catch (error) {
      toast.error("Could not update comment", {
        description: errorMessage(error),
      });
    }
  };

  const confirmDelete = async () => {
    if (remove.isPending) return;
    try {
      const result = await remove.mutateAsync(comment.id);
      toast.success(result.message || "Comment deleted.");
      setDeleteOpen(false);
    } catch (error) {
      toast.error("Could not delete comment", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <article className="rounded-lg border bg-background p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium">
            {author.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{author}</p>
            <p className="text-xs text-foreground/70">
              {new Date(comment.createdAt).toLocaleString()}
              {wasEdited ? " · edited" : ""}
            </p>
          </div>
        </div>
        {isAuthor ? (
          <div className="flex shrink-0 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setContent(comment.content);
                setEditing((value) => !value);
              }}
              disabled={update.isPending || remove.isPending}
            >
              <Pencil /> {editing ? "Cancel" : "Edit"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="icon-sm"
              onClick={() => setDeleteOpen(true)}
              disabled={update.isPending || remove.isPending}
              aria-label="Delete comment"
            >
              <Trash2 />
            </Button>
          </div>
        ) : null}
      </div>

      {editing ? (
        <form
          onSubmit={(event) => void saveEdit(event)}
          className="mt-4 space-y-3"
        >
          <textarea
            aria-label="Edit comment"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={2000}
            rows={3}
            disabled={update.isPending}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          />
          {update.error ? (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(update.error)}
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-foreground/70">
              {content.length}/2000
            </span>
            <Button
              type="submit"
              size="sm"
              disabled={
                update.isPending || !content.trim() || content.length > 2000
              }
            >
              {update.isPending ? (
                <>
                  <Spinner className="size-3.5" /> Saving…
                </>
              ) : (
                "Save comment"
              )}
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6">
          {comment.content}
        </p>
      )}

      <Dialog
        open={deleteOpen}
        onOpenChange={(open) => !remove.isPending && setDeleteOpen(open)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete comment?</DialogTitle>
            <DialogDescription>
              This comment will be removed from the conversation.
            </DialogDescription>
          </DialogHeader>
          {remove.error ? (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage(remove.error)}
            </p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={remove.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void confirmDelete()}
              disabled={remove.isPending}
            >
              {remove.isPending ? (
                <>
                  <Spinner className="size-4" /> Deleting…
                </>
              ) : (
                "Delete comment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}

export function TaskComments({
  slug,
  projectId,
  taskId,
}: {
  slug: string;
  projectId: string;
  taskId: string;
}) {
  const [page, setPage] = useState(1);
  const [content, setContent] = useState("");
  const commentsQuery = useComments(slug, projectId, taskId, {
    page,
    limit: 20,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const create = useCreateComment(slug, projectId, taskId);
  const meQuery = useGetMe();
  const currentUser = meQuery.data?.data as { id?: string } | undefined;
  const comments = commentsQuery.data?.data ?? [];
  const meta = commentsQuery.data?.metaData;

  useEffect(() => {
    const lastPage = Math.max(1, meta?.totalPages ?? 1);
    if (page > lastPage) setPage(lastPage);
  }, [meta?.totalPages, page]);

  const submitComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = content.trim();
    if (!value || value.length > 2000 || create.isPending) return;
    try {
      const result = await create.mutateAsync({ content: value });
      toast.success(result.message || "Comment added.");
      setContent("");
      setPage(1);
    } catch (error) {
      toast.error("Could not add comment", {
        description: errorMessage(error),
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-4" /> Comments
        </CardTitle>
        <CardDescription>Conversation on this task.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form
          onSubmit={(event) => void submitComment(event)}
          className="space-y-3"
        >
          <textarea
            aria-label="Write a comment"
            placeholder="Write a comment…"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            maxLength={2000}
            rows={3}
            disabled={create.isPending}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none placeholder:text-foreground/50 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-foreground/70">
              Comments can contain up to 2,000 characters.
            </span>
            <Button
              type="submit"
              disabled={
                create.isPending || !content.trim() || content.length > 2000
              }
            >
              {create.isPending ? (
                <>
                  <Spinner className="size-4" /> Posting…
                </>
              ) : (
                "Post comment"
              )}
            </Button>
          </div>
        </form>

        {commentsQuery.isLoading ? (
          <CommentSkeleton />
        ) : commentsQuery.isError ? (
          <div className="rounded-lg border border-dashed p-6">
            <p className="font-medium">Could not load comments</p>
            <p className="mt-1 text-sm text-foreground/70">
              {errorMessage(commentsQuery.error)}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => void commentsQuery.refetch()}
              disabled={commentsQuery.isFetching}
            >
              {commentsQuery.isFetching ? "Retrying…" : "Try again"}
            </Button>
          </div>
        ) : comments.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <MessageSquare className="mx-auto size-7 text-foreground/70" />
            <h3 className="mt-3 text-sm font-medium">No comments yet</h3>
            <p className="mt-1 text-sm text-foreground/70">
              Start the conversation by adding a comment.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                currentUserId={currentUser?.id}
                slug={slug}
                projectId={projectId}
                taskId={taskId}
              />
            ))}
            {meta && meta.totalPages > 1 ? (
              <div className="flex items-center justify-between gap-3 pt-2">
                <p className="text-xs text-foreground/70">
                  Page {meta.page} of {meta.totalPages} · {meta.total} comments
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={page <= 1 || commentsQuery.isFetching}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((value) => value + 1)}
                    disabled={
                      page >= meta.totalPages || commentsQuery.isFetching
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { walkthroughService } from "@/services/walkthrough.service";
import type {
  CreateCommentRequest,
  CreateWalkthroughRequest,
  UpdateWalkthroughRequest,
} from "@/types/walkthrough";

export function useWalkthroughs(
  owner: string,
  repo: string,
  prNumber: number,
) {
  return useQuery({
    queryKey: ["walkthroughs", owner, repo, prNumber],
    queryFn: () => walkthroughService.list(owner, repo, prNumber),
    enabled: !!owner && !!repo && !!prNumber,
  });
}

export function useWalkthrough(id: string) {
  return useQuery({
    queryKey: ["walkthrough", id],
    queryFn: () => walkthroughService.getById(id),
    enabled: !!id,
  });
}

export function useCreateWalkthrough(
  owner: string,
  repo: string,
  prNumber: number,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateWalkthroughRequest) =>
      walkthroughService.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["walkthroughs", owner, repo, prNumber],
      });
    },
  });
}

export function useUpdateWalkthrough(
  owner: string,
  repo: string,
  prNumber: number,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateWalkthroughRequest;
    }) => walkthroughService.update(id, request),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["walkthroughs", owner, repo, prNumber],
      });
      queryClient.invalidateQueries({
        queryKey: ["walkthrough", variables.id],
      });
    },
  });
}

export function useDeleteWalkthrough(
  owner: string,
  repo: string,
  prNumber: number,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => walkthroughService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["walkthroughs", owner, repo, prNumber],
      });
    },
  });
}

// ── Comment hooks ──

export function useWalkthroughComments(walkthroughId: string) {
  return useQuery({
    queryKey: ["walkthroughComments", walkthroughId],
    queryFn: () => walkthroughService.listComments(walkthroughId),
    enabled: !!walkthroughId,
  });
}

export function useCreateComment(walkthroughId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateCommentRequest) =>
      walkthroughService.createComment(walkthroughId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["walkthroughComments", walkthroughId],
      });
    },
  });
}

export function useDeleteComment(walkthroughId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) =>
      walkthroughService.deleteComment(walkthroughId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["walkthroughComments", walkthroughId],
      });
    },
  });
}

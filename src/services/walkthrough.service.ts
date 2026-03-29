import apiClient from "@/lib/axios";
import type { DataResponse, ListData } from "@/types/api";
import type {
  CreateCommentRequest,
  CreateWalkthroughRequest,
  UpdateWalkthroughRequest,
  Walkthrough,
  WalkthroughComment,
  WalkthroughSummary,
} from "@/types/walkthrough";

export const walkthroughService = {
  async create(
    request: CreateWalkthroughRequest,
  ): Promise<DataResponse<Walkthrough>> {
    const { data } = await apiClient.post<DataResponse<Walkthrough>>(
      "/v1/walkthroughs",
      request,
    );
    return data;
  },

  async list(
    owner: string,
    repo: string,
    prNumber: number,
  ): Promise<DataResponse<ListData<WalkthroughSummary>>> {
    const { data } = await apiClient.get<
      DataResponse<ListData<WalkthroughSummary>>
    >("/v1/walkthroughs", { params: { owner, repo, prNumber } });
    return data;
  },

  async getById(id: string): Promise<DataResponse<Walkthrough>> {
    const { data } = await apiClient.get<DataResponse<Walkthrough>>(
      `/v1/walkthroughs/${id}`,
    );
    return data;
  },

  async update(
    id: string,
    request: UpdateWalkthroughRequest,
  ): Promise<DataResponse<Walkthrough>> {
    const { data } = await apiClient.put<DataResponse<Walkthrough>>(
      `/v1/walkthroughs/${id}`,
      request,
    );
    return data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/v1/walkthroughs/${id}`);
  },

  // ── Comments ──

  async createComment(
    walkthroughId: string,
    request: CreateCommentRequest,
  ): Promise<DataResponse<WalkthroughComment>> {
    const { data } = await apiClient.post<DataResponse<WalkthroughComment>>(
      `/v1/walkthroughs/${walkthroughId}/comments`,
      request,
    );
    return data;
  },

  async listComments(
    walkthroughId: string,
  ): Promise<DataResponse<ListData<WalkthroughComment>>> {
    const { data } = await apiClient.get<
      DataResponse<ListData<WalkthroughComment>>
    >(`/v1/walkthroughs/${walkthroughId}/comments`);
    return data;
  },

  async deleteComment(
    walkthroughId: string,
    commentId: string,
  ): Promise<void> {
    await apiClient.delete(
      `/v1/walkthroughs/${walkthroughId}/comments/${commentId}`,
    );
  },
};

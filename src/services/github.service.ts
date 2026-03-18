import apiClient from "@/lib/axios";
import type { ApiResponse, PullRequest, Repository } from "@/types/github";

export const githubService = {
  async getRepositories(
    page = 1,
    perPage = 30,
    sort = "updated",
    q?: string
  ): Promise<Repository[]> {
    const { data } = await apiClient.get<ApiResponse<Repository[]>>(
      "/v1/github/repos",
      { params: { page, perPage, sort, ...(q ? { q } : {}) } }
    );
    return data.data;
  },

  async getPullRequests(
    owner: string,
    repo: string,
    state = "open",
    page = 1,
    perPage = 30
  ): Promise<PullRequest[]> {
    const { data } = await apiClient.get<ApiResponse<PullRequest[]>>(
      `/v1/github/repos/${owner}/${repo}/pulls`,
      { params: { state, page, perPage } }
    );
    return data.data;
  },

  async getPullRequest(
    owner: string,
    repo: string,
    pullNumber: number
  ): Promise<PullRequest> {
    const { data } = await apiClient.get<ApiResponse<PullRequest>>(
      `/v1/github/repos/${owner}/${repo}/pulls/${pullNumber}`
    );
    return data.data;
  },
};

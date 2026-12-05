
import { apiRequest } from "@/lib/api";

import type {
  CreatePostPayload,
  CreatePostResponse,
  DeletePostResponse,
  PostDetailResponse,
  PostListResponse,
  UpdatePostPayload,
  UpdatePostResponse,
} from "@/types/post";

export async function getPosts(
  page: number = 1,
  perPage: 5 | 10 = 10
): Promise<PostListResponse> {
  const query = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });

  return apiRequest<PostListResponse>(
    `/posts?${query.toString()}`,
    {
      method: "GET",
    },
    true
  );
}

export async function getPost(
  postId: number
): Promise<PostDetailResponse> {
  return apiRequest<PostDetailResponse>(
    `/posts/${postId}`,
    {
      method: "GET",
    },
    true
  );
}

export async function createPost(
  payload: CreatePostPayload
): Promise<CreatePostResponse> {
  return apiRequest<CreatePostResponse>(
    "/posts",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function updatePost(
  postId: number,
  payload: UpdatePostPayload
): Promise<UpdatePostResponse> {
  return apiRequest<UpdatePostResponse>(
    `/posts/${postId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function deletePost(
  postId: number
): Promise<DeletePostResponse> {
  return apiRequest<DeletePostResponse>(
    `/posts/${postId}`,
    {
      method: "DELETE",
    },
    true
  );
}

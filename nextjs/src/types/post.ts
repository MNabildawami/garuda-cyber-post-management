
export interface PostUser {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  user_id: number;
  title: string;
  content: string;
  user: PostUser;
  created_at: string;
  updated_at: string;
}

export interface PostPaginationLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

export interface PostPaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PostListResponse {
  data: Post[];
  links: PostPaginationLinks;
  meta: PostPaginationMeta;
}

export interface PostDetailResponse {
  data: Post;
}

export interface CreatePostPayload {
  title: string;
  content: string;
}

export interface CreatePostResponse {
  data: Post;
}

export type UpdatePostPayload = CreatePostPayload;

export type UpdatePostResponse = CreatePostResponse;

export interface DeletePostResponse {
  message: string;
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    /**
     * Display a listing of posts with pagination.
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'in:5,10'],
        ]);

        $perPage = $validated['per_page'] ?? 10;

        $posts = Post::query()
            ->with('user')
            ->latest()
            ->paginate($perPage);

        return PostResource::collection($posts);
    }

    /**
     * Store a newly created post.
     */
    public function store(PostRequest $request): JsonResponse
    {
        $post = $request->user()
            ->posts()
            ->create($request->validated());

        $post->load('user');

        return (new PostResource($post))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified post.
     */
    public function show(string $id)
    {
        $post = Post::with('user')->findOrFail($id);

        return new PostResource($post);
    }

    /**
     * Update the specified post.
     */
    public function update(PostRequest $request, string $id)
    {
        $post = Post::findOrFail($id);

        Gate::authorize('update', $post);

        $post->update($request->validated());

        $post->load('user');

        return new PostResource($post);
    }

    /**
     * Remove the specified post.
     */
    public function destroy(string $id): JsonResponse
    {
        $post = Post::findOrFail($id);

        Gate::authorize('delete', $post);

        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully',
        ], 200);
    }
}

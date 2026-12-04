<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PostApiTest extends TestCase
{
    use RefreshDatabase;

    private function makePost(User $user, array $attributes = []): Post
    {
        return $user->posts()->create(array_merge([
            'title' => 'Feature Test Post',
            'content' => 'Content for feature testing.',
        ], $attributes));
    }

    public function test_post_list_returns_ten_items_by_default(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        for ($i = 1; $i <= 11; $i++) {
            $this->makePost($user, [
                'title' => "Post $i",
            ]);
        }

        $response = $this->getJson('/api/posts');

        $response
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.total', 11)
            ->assertJsonPath('meta.last_page', 2);
    }

    public function test_post_list_supports_five_items_per_page(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        for ($i = 1; $i <= 6; $i++) {
            $this->makePost($user, [
                'title' => "Pagination Post $i",
            ]);
        }

        $response = $this->getJson('/api/posts?per_page=5&page=2');

        $response
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('meta.total', 6);
    }

    public function test_post_list_rejects_unsupported_page_size(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/posts?per_page=7');

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page']);
    }

    public function test_authenticated_user_can_view_post_details(): void
    {
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        $post = $this->makePost($owner);

        Sanctum::actingAs($anotherUser);

        $response = $this->getJson("/api/posts/{$post->id}");

        $response
            ->assertOk()
            ->assertJsonPath('data.id', $post->id)
            ->assertJsonPath('data.user_id', $owner->id)
            ->assertJsonPath('data.title', 'Feature Test Post')
            ->assertJsonPath('data.user.id', $owner->id);
    }

    public function test_user_can_create_post_without_spoofing_owner(): void
    {
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        Sanctum::actingAs($owner);

        $response = $this->postJson('/api/posts', [
            'title' => 'Created Through Feature Test',
            'content' => 'Testing authenticated post ownership.',
            'user_id' => $anotherUser->id,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.user_id', $owner->id)
            ->assertJsonPath('data.title', 'Created Through Feature Test');

        $this->assertDatabaseHas('posts', [
            'title' => 'Created Through Feature Test',
            'user_id' => $owner->id,
        ]);

        $this->assertDatabaseMissing('posts', [
            'title' => 'Created Through Feature Test',
            'user_id' => $anotherUser->id,
        ]);
    }

    public function test_user_can_update_own_post(): void
    {
        $user = User::factory()->create();

        $post = $this->makePost($user);

        Sanctum::actingAs($user);

        $response = $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Updated Feature Test Post',
            'content' => 'Updated feature test content.',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('data.title', 'Updated Feature Test Post')
            ->assertJsonPath('data.user_id', $user->id);

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => 'Updated Feature Test Post',
            'user_id' => $user->id,
        ]);
    }

    public function test_user_cannot_update_another_users_post(): void
    {
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        $post = $this->makePost($owner);

        Sanctum::actingAs($anotherUser);

        $response = $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Unauthorized Update',
            'content' => 'This update must be rejected.',
        ]);

        $response->assertForbidden();

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => 'Feature Test Post',
            'user_id' => $owner->id,
        ]);
    }

    public function test_user_can_delete_own_post(): void
    {
        $user = User::factory()->create();

        $post = $this->makePost($user);

        Sanctum::actingAs($user);

        $response = $this->deleteJson("/api/posts/{$post->id}");

        $response
            ->assertOk()
            ->assertJsonPath('message', 'Post deleted successfully');

        $this->assertDatabaseMissing('posts', [
            'id' => $post->id,
        ]);
    }

    public function test_user_cannot_delete_another_users_post(): void
    {
        $owner = User::factory()->create();
        $anotherUser = User::factory()->create();

        $post = $this->makePost($owner);

        Sanctum::actingAs($anotherUser);

        $response = $this->deleteJson("/api/posts/{$post->id}");

        $response->assertForbidden();

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'user_id' => $owner->id,
        ]);
    }

    public function test_post_endpoints_require_authentication(): void
    {
        $user = User::factory()->create();

        $post = $this->makePost($user);

        $this->getJson('/api/posts')
            ->assertUnauthorized();

        $this->postJson('/api/posts', [
            'title' => 'Unauthenticated Post',
            'content' => 'Should not be created.',
        ])->assertUnauthorized();

        $this->getJson("/api/posts/{$post->id}")
            ->assertUnauthorized();

        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Unauthorized Update',
            'content' => 'Should not be updated.',
        ])->assertUnauthorized();

        $this->deleteJson("/api/posts/{$post->id}")
            ->assertUnauthorized();
    }

    public function test_missing_post_returns_404(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $missingId = 999999;

        $this->getJson("/api/posts/{$missingId}")
            ->assertNotFound();

        $this->putJson("/api/posts/{$missingId}", [
            'title' => 'Missing Post',
            'content' => 'This post does not exist.',
        ])->assertNotFound();

        $this->deleteJson("/api/posts/{$missingId}")
            ->assertNotFound();
    }

    public function test_create_and_update_reject_invalid_payloads(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $post = $this->makePost($user);

        $this->postJson('/api/posts', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'content']);

        $this->putJson("/api/posts/{$post->id}", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'content']);
    }
}

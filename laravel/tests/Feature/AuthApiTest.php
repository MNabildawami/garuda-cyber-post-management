<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register(): void
    {
        $payload = [
            'name' => 'Feature Test User',
            'email' => 'feature.register@example.com',
            'password' => 'StrongPassword123!',
            'password_confirmation' => 'StrongPassword123!',
        ];

        $response = $this->postJson('/api/register', $payload);

        $response
            ->assertCreated()
            ->assertJsonPath('message', 'Registration successful');

        $this->assertDatabaseHas('users', [
            'name' => 'Feature Test User',
            'email' => 'feature.register@example.com',
        ]);

        $user = User::where(
            'email',
            'feature.register@example.com'
        )->firstOrFail();

        $this->assertNotSame(
            'StrongPassword123!',
            $user->password
        );

        $this->assertTrue(
            Hash::check('StrongPassword123!', $user->password)
        );
    }

    public function test_register_rejects_duplicate_email(): void
    {
        User::factory()->create([
            'email' => 'duplicate@example.com',
        ]);

        $response = $this->postJson('/api/register', [
            'name' => 'Another User',
            'email' => 'duplicate@example.com',
            'password' => 'StrongPassword123!',
            'password_confirmation' => 'StrongPassword123!',
        ]);

        $response
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_user_can_login_and_receive_bearer_token(): void
    {
        $user = User::factory()->create([
            'email' => 'login@example.com',
            'password' => 'TestPassword123!',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'login@example.com',
            'password' => 'TestPassword123!',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('message', 'Login successful')
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonStructure([
                'message',
                'data' => [
                    'user' => [
                        'id',
                        'name',
                        'email',
                    ],
                    'token',
                    'token_type',
                ],
            ]);
    }

    public function test_login_rejects_incorrect_password(): void
    {
        User::factory()->create([
            'email' => 'wrong.password@example.com',
            'password' => 'CorrectPassword123!',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'wrong.password@example.com',
            'password' => 'IncorrectPassword123!',
        ]);

        $response
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Invalid credentials');
    }

    public function test_logout_revokes_active_token(): void
    {
        $user = User::factory()->create();

        $plainTextToken = $user
            ->createToken('feature-test-token')
            ->plainTextToken;

        $storedToken = $user->tokens()
            ->where('name', 'feature-test-token')
            ->firstOrFail();

        $logoutResponse = $this
            ->withToken($plainTextToken)
            ->postJson('/api/logout');

        $logoutResponse
            ->assertOk()
            ->assertJsonPath('message', 'Logout successful');

        $this->assertDatabaseMissing('personal_access_tokens', [
            'id' => $storedToken->id,
        ]);

        // Bersihkan cache guard sebelum request berikutnya.
        $this->app['auth']->forgetGuards();

        $this
            ->withToken($plainTextToken)
            ->getJson('/api/user')
            ->assertUnauthorized();
    }
}
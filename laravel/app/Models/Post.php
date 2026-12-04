<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['title', 'content'])]
class Post extends Model
{
    /**
     * Get the user who owns this post.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
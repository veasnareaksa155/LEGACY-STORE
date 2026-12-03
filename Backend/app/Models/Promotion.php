<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Promotion extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'title',
        'discount_percent',
        'is_free_ship',
        'is_active',
        'expires_at',
    ];

    protected $casts = [
        'discount_percent' => 'integer',
        'is_free_ship' => 'boolean',
        'is_active' => 'boolean',
        'expires_at' => 'datetime',
    ];
}

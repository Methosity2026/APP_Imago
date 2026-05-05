<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $fillable = [
        'room',
        'username',
        'owner',
        'message_count',
        'hash',
        'primary_chat_color',
        'secondary_chat_color',
        'suspended_at',
    ];

}

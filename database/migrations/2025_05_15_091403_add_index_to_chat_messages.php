<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Only add the index if the 'room' column already exists.
        // The 'room' column is added in a later migration (2025_11_19),
        // so on a fresh database this index will be created there instead.
        if (Schema::hasColumn('chat_messages', 'room')) {
            Schema::table('chat_messages', function (Blueprint $table) {
                $table->index(['room', 'created_at']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('chat_messages', function (Blueprint $table) {
            $table->dropIndex(['room', 'created_at']);
        });
    }
};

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
        Schema::table('chat_messages', function (Blueprint $table) {
            if (!Schema::hasColumn('chat_messages', 'room')) {
                $table->string('room')->after('sender');
            }

            if (!Schema::hasColumn('chat_messages', 'room_hash')) {
                $table->string('room_hash')->nullable()->after('room');
            }
        });

        // Add the index that was skipped in the earlier migration (2025_05_15)
        // because the 'room' column didn't exist yet on a fresh database.
        if (Schema::hasColumn('chat_messages', 'room')) {
            $indexName = 'chat_messages_room_created_at_index';
            $hasIndex = collect(Schema::getIndexes('chat_messages'))
                ->pluck('name')
                ->contains($indexName);

            if (!$hasIndex) {
                Schema::table('chat_messages', function (Blueprint $table) {
                    $table->index(['room', 'created_at']);
                });
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('chat_messages', function (Blueprint $table) {
            if (Schema::hasColumn('chat_messages', 'room_hash')) {
                $table->dropColumn('room_hash');
            }

            if (Schema::hasColumn('chat_messages', 'room')) {
                $table->dropColumn('room');
            }
        });
    }
};

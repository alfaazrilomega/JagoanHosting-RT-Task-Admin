<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('house_id')->constrained('houses')->onDelete('cascade');
            $table->foreignId('resident_id')->constrained('residents')->onDelete('cascade');
            $table->foreignId('due_type_id')->constrained('due_types')->onDelete('cascade');
            $table->decimal('amount', 10, 2);
            $table->date('paid_at');
            $table->tinyInteger('period_start_month')->unsigned();
            $table->smallInteger('period_start_year')->unsigned();
            $table->tinyInteger('period_end_month')->unsigned();
            $table->smallInteger('period_end_year')->unsigned();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};

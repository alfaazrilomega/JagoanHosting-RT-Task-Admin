<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('billings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('house_id')->constrained('houses')->onDelete('cascade');
            $table->foreignId('resident_id')->nullable()->constrained('residents')->onDelete('set null');
            $table->foreignId('due_type_id')->constrained('due_types')->onDelete('cascade');
            $table->tinyInteger('billing_month')->unsigned();
            $table->smallInteger('billing_year')->unsigned();
            $table->decimal('amount', 10, 2);
            $table->enum('status', ['lunas', 'belum'])->default('belum');
            $table->foreignId('payment_id')->nullable()->constrained('payments')->onDelete('set null');
            $table->timestamp('paid_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['house_id', 'due_type_id', 'billing_month', 'billing_year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('billings');
    }
};

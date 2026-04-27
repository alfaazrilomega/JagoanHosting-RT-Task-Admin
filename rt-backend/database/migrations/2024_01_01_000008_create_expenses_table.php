<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('expense_categories')->onDelete('cascade');
            $table->text('description')->nullable();
            $table->decimal('amount', 10, 2);
            $table->date('expense_date');
            $table->tinyInteger('expense_month')->unsigned();
            $table->smallInteger('expense_year')->unsigned();
            $table->timestamps();

            $table->index(['expense_month', 'expense_year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};

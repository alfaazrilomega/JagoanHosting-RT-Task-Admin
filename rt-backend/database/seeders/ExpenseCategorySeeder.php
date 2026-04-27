<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ExpenseCategory;

class ExpenseCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Gaji Satpam',       'is_recurring' => true],
            ['name' => 'Token Listrik',      'is_recurring' => true],
            ['name' => 'Perbaikan Jalan',    'is_recurring' => false],
            ['name' => 'Perbaikan Selokan',  'is_recurring' => false],
            ['name' => 'Kebersihan Umum',    'is_recurring' => false],
            ['name' => 'Lain-lain',          'is_recurring' => false],
        ];

        foreach ($categories as $cat) {
            ExpenseCategory::firstOrCreate(['name' => $cat['name']], $cat);
        }
    }
}

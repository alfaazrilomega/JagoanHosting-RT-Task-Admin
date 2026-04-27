<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            DueTypeSeeder::class,
            HouseSeeder::class,
            ExpenseCategorySeeder::class,
            ResidentSeeder::class,
        ]);
    }
}

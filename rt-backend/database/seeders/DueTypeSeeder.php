<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\DueType;

class DueTypeSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            ['name' => 'Satpam',     'amount' => 100000, 'is_active' => true],
            ['name' => 'Kebersihan', 'amount' => 15000,  'is_active' => true],
        ];

        foreach ($types as $type) {
            DueType::firstOrCreate(['name' => $type['name']], $type);
        }
    }
}

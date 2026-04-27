<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\House;

class HouseSeeder extends Seeder
{
    public function run(): void
    {
        $houses = [];
        for ($i = 1; $i <= 20; $i++) {
            $houses[] = [
                'house_number' => 'No. ' . $i,
                'address'      => 'Jl. Perumahan Elite Blok A No. ' . $i,
                'status'       => 'tidak_dihuni',
                'notes'        => null,
            ];
        }

        foreach ($houses as $house) {
            House::firstOrCreate(
                ['house_number' => $house['house_number']],
                $house
            );
        }
    }
}

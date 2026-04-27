<?php

namespace Database\Seeders;

use App\Models\Resident;
use App\Models\House;
use App\Models\HouseResident;
use App\Models\DueType;
use App\Models\Billing;
use App\Models\Payment;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ResidentSeeder extends Seeder
{
    public function run(): void
    {
        // 1. CLEAR OLD DATA SO IT DOESNT DUPLICATE IF YOU RUN IT TWICE
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        Resident::where('full_name', '!=', 'Yanto Sukorejo')->delete();
        HouseResident::where('resident_id', '!=', 1)->delete(); // Keep Yanto
        Billing::truncate();
        Payment::truncate();
        Expense::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 2. CREATE 14 RESIDENTS WITH UNIQUE DATA
        $sourcePhoto = 'ktp/HEY9Ci218Ryh9CtuNOzOBojxSTmz6Z2tNAVKPtBh.jpg';
        $photoExists = Storage::disk('public')->exists($sourcePhoto);

        $residentsData = [
            ['full_name' => 'Budi Santoso',      'resident_type' => 'tetap',   'phone' => '+6281234567801', 'is_married' => 1],
            ['full_name' => 'Siti Rahayu',        'resident_type' => 'tetap',   'phone' => '+6282345678902', 'is_married' => 1],
            ['full_name' => 'Ahmad Fauzi',        'resident_type' => 'tetap',   'phone' => '+6283456789003', 'is_married' => 0],
            ['full_name' => 'Dewi Anggraini',     'resident_type' => 'kontrak', 'phone' => '+6284567890104', 'is_married' => 1],
            ['full_name' => 'Rizky Pratama',      'resident_type' => 'tetap',   'phone' => '+6285678901205', 'is_married' => 0],
            ['full_name' => 'Nurul Hidayah',      'resident_type' => 'tetap',   'phone' => '+6286789012306', 'is_married' => 1],
            ['full_name' => 'Hendra Gunawan',     'resident_type' => 'kontrak', 'phone' => '+6287890123407', 'is_married' => 0],
            ['full_name' => 'Rina Wulandari',     'resident_type' => 'tetap',   'phone' => '+6288901234508', 'is_married' => 1],
            ['full_name' => 'Dodi Kurniawan',     'resident_type' => 'tetap',   'phone' => '+6289012345609', 'is_married' => 1],
            ['full_name' => 'Maya Sari',          'resident_type' => 'kontrak', 'phone' => '+6281123456710', 'is_married' => 0],
            ['full_name' => 'Eko Prasetyo',       'resident_type' => 'tetap',   'phone' => '+6282234567811', 'is_married' => 1],
            ['full_name' => 'Lestari Handayani',  'resident_type' => 'tetap',   'phone' => '+6283345678912', 'is_married' => 0],
            ['full_name' => 'Farhan Maulana',     'resident_type' => 'kontrak', 'phone' => '+6284456789013', 'is_married' => 0],
            ['full_name' => 'Indah Permatasari',  'resident_type' => 'tetap',   'phone' => '+6285567890114', 'is_married' => 1],
        ];

        foreach ($residentsData as $i => $data) {
            $ktpPath = null;
            if ($photoExists) {
                // Different unique filenames for the same image
                $newName = 'ktp/resident_' . ($i + 1) . '_' . uniqid() . '.jpg';
                Storage::disk('public')->copy($sourcePhoto, $newName);
                $ktpPath = $newName;
            }

            Resident::create([
                'full_name'     => $data['full_name'],
                'resident_type' => $data['resident_type'],
                'phone'         => $data['phone'],
                'is_married'    => $data['is_married'],
                'ktp_photo'     => $ktpPath,
            ]);
        }

        // 3. ASSIGN RESIDENTS TO HOUSES 2-15
        $newResidents = Resident::where('full_name', '!=', 'Yanto Sukorejo')->orderBy('id')->get();
        $availableHouses = House::orderBy('id')->skip(1)->take(14)->get();
        
        $occupiedHouses = [];

        $yantoHouse = HouseResident::where('is_active', true)->first();
        if ($yantoHouse) {
            $occupiedHouses[] = $yantoHouse;
        }

        foreach ($availableHouses as $idx => $house) {
            $resident = $newResidents[$idx] ?? null;
            if (!$resident) break;

            $hr = HouseResident::create([
                'house_id'    => $house->id,
                'resident_id' => $resident->id,
                'start_date'  => Carbon::parse('2025-12-01')->format('Y-m-d'),
                'is_active'   => true,
            ]);

            $house->update(['status' => 'dihuni']);
            $occupiedHouses[] = $hr;
        }

        // 4. GENERATE TAGIHAN (BILLINGS) FOR ALL 12 MONTHS OF 2026
        $dueTypes = DueType::where('is_active', true)->get();
        $monthsToGenerate = [];
        for ($m = 1; $m <= 12; $m++) {
            $monthsToGenerate[] = ['month' => $m, 'year' => 2026];
        }

        foreach ($occupiedHouses as $hr) {
            foreach ($dueTypes as $due) {
                foreach ($monthsToGenerate as $m) {
                    Billing::create([
                        'house_id'      => $hr->house_id,
                        'resident_id'   => $hr->resident_id,
                        'due_type_id'   => $due->id,
                        'billing_month' => $m['month'],
                        'billing_year'  => $m['year'],
                        'amount'        => $due->amount,
                        'status'        => 'belum',
                    ]);
                }
            }
        }

        // 5. GENERATE PEMBAYARAN (PAYMENTS) - Simulate Monthly Payments
        for ($month = 1; $month <= 12; $month++) {
            
            foreach ($occupiedHouses as $index => $hr) {
                $shouldPay = rand(1, 100) <= 85; 
                if (!$shouldPay) continue;

                $dateInMonth = Carbon::create(2026, $month, rand(5, 25));

                foreach ($dueTypes as $due) {
                    $unpaidBillings = Billing::where('house_id', $hr->house_id)
                        ->where('due_type_id', $due->id)
                        ->where('status', 'belum')
                        ->where('billing_month', '<=', $month)
                        ->orderBy('billing_year')
                        ->orderBy('billing_month')
                        ->get();

                    if ($unpaidBillings->isEmpty()) continue;

                    $firstBill = $unpaidBillings->first();
                    $lastBill  = $unpaidBillings->last();
                    $totalPaid = $unpaidBillings->sum('amount');

                    $payment = Payment::create([
                        'house_id'           => $hr->house_id,
                        'resident_id'        => $hr->resident_id,
                        'due_type_id'        => $due->id,
                        'amount'             => $totalPaid,
                        'paid_at'            => $dateInMonth->copy()->addDays(rand(0, 3))->format('Y-m-d'),
                        'period_start_month' => $firstBill->billing_month,
                        'period_start_year'  => $firstBill->billing_year,
                        'period_end_month'   => $lastBill->billing_month,
                        'period_end_year'    => $lastBill->billing_year,
                        'notes'              => "Pembayaran otomatis via seeder",
                    ]);

                    Billing::whereIn('id', $unpaidBillings->pluck('id'))
                        ->update([
                            'status'     => 'lunas',
                            'payment_id' => $payment->id,
                            'paid_at'    => $payment->paid_at,
                        ]);
                }
            }
        }

        // 6. GENERATE EXPENSES (PENGELUARAN) FOR 2026
        $expenseCategories = ExpenseCategory::all();
        $salaryCategory = $expenseCategories->where('name', 'Gaji Satpam')->first();
        $electricityCategory = $expenseCategories->where('name', 'Token Listrik')->first();
        $otherCategories = $expenseCategories->whereNotIn('name', ['Gaji Satpam', 'Token Listrik']);

        for ($month = 1; $month <= 12; $month++) {
            Expense::create([
                'category_id'   => $salaryCategory->id ?? 1,
                'description'   => "Gaji Satpam Bulan " . $month,
                'amount'        => 1000000,
                'expense_month' => $month,
                'expense_year'  => 2026,
                'expense_date'  => Carbon::create(2026, $month, 1)->format('Y-m-d'),
            ]);

            Expense::create([
                'category_id'   => $electricityCategory->id ?? 2,
                'description'   => "Token Listrik Fasum",
                'amount'        => rand(100000, 200000),
                'expense_month' => $month,
                'expense_year'  => 2026,
                'expense_date'  => Carbon::create(2026, $month, 5)->format('Y-m-d'),
            ]);

            $randomExpenseCount = rand(0, 1);
            for ($j = 0; $j < $randomExpenseCount; $j++) {
                $randomCat = $otherCategories->random();
                Expense::create([
                    'category_id'   => $randomCat->id,
                    'description'   => "Pengeluaran " . $randomCat->name,
                    'amount'        => rand(100000, 500000),
                    'expense_month' => $month,
                    'expense_year'  => 2026,
                    'expense_date'  => Carbon::create(2026, $month, rand(10, 28))->format('Y-m-d'),
                ]);
            }
        }
        
        Expense::create([
            'category_id'   => $otherCategories->first()->id ?? 3,
            'description'   => "Perbaikan Darurat Infrastruktur RT",
            'amount'        => 2000000,
            'expense_month' => 4,
            'expense_year'  => 2026,
            'expense_date'  => Carbon::create(2026, 4, 15)->format('Y-m-d'),
        ]);

        $this->command->info('✅ 14 Penghuni, Tagihan 12 Bulan, Pembayaran, dan Pengeluaran Realistis (2026) Berhasil Dibuat!');
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use App\Models\House;
use App\Models\DueType;
use App\Models\HouseResident;
use Illuminate\Http\Request;

class BillingController extends Controller
{
    /**
     * List billings with filters: month, year, house_id, status
     */
    public function index(Request $request)
    {
        $query = Billing::with(['house', 'resident', 'dueType', 'payment']);

        if ($request->filled('month')) {
            $query->where('billing_month', $request->month);
        }
        if ($request->filled('year')) {
            $query->where('billing_year', $request->year);
        }
        if ($request->filled('house_id')) {
            $query->where('house_id', $request->house_id);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->orderBy('billing_year')->orderBy('billing_month')->get());
    }

    /**
     * Auto-generate billings for all occupied houses for a given month/year.
     * Skips if billing already exists (unique constraint).
     */
    public function generate(Request $request)
    {
        $data = $request->validate([
            'month' => 'required|integer|min:1|max:12',
            'year'  => 'required|integer|min:2020',
        ]);

        $dueTypes = DueType::where('is_active', true)->get();
        $occupiedHouses = HouseResident::with('house', 'resident')
            ->where('is_active', true)
            ->get();

        $created = 0;
        foreach ($occupiedHouses as $hr) {
            foreach ($dueTypes as $due) {
                $exists = Billing::where([
                    'house_id'      => $hr->house_id,
                    'due_type_id'   => $due->id,
                    'billing_month' => $data['month'],
                    'billing_year'  => $data['year'],
                ])->exists();

                if (!$exists) {
                    Billing::create([
                        'house_id'      => $hr->house_id,
                        'resident_id'   => $hr->resident_id,
                        'due_type_id'   => $due->id,
                        'billing_month' => $data['month'],
                        'billing_year'  => $data['year'],
                        'amount'        => $due->amount,
                        'status'        => 'belum',
                    ]);
                    $created++;
                }
            }
        }

        return response()->json([
            'message' => "Berhasil membuat {$created} tagihan baru untuk " . date('F', mktime(0,0,0,$data['month'],1)) . " {$data['year']}.",
            'created' => $created,
        ]);
    }

    public function show(Billing $billing)
    {
        return response()->json($billing->load(['house', 'resident', 'dueType', 'payment']));
    }

    public function summary(Request $request)
    {
        $month = $request->get('month', now()->month);
        $year  = $request->get('year', now()->year);

        $billings = Billing::with(['house', 'dueType', 'resident'])
            ->where('billing_month', $month)
            ->where('billing_year', $year)
            ->get();

        $total  = $billings->count();
        $lunas  = $billings->where('status', 'lunas')->count();
        $belum  = $billings->where('status', 'belum')->count();
        $income = $billings->where('status', 'lunas')->sum('amount');

        return response()->json(compact('total', 'lunas', 'belum', 'income', 'billings'));
    }
}

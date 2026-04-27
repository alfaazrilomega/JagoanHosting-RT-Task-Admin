<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Billing;
use App\Models\DueType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with(['house', 'resident', 'dueType']);

        if ($request->filled('house_id'))    $query->where('house_id', $request->house_id);
        if ($request->filled('due_type_id')) $query->where('due_type_id', $request->due_type_id);
        if ($request->filled('year'))        $query->where('period_start_year', $request->year);

        return response()->json($query->orderByDesc('paid_at')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'house_id'           => 'required|exists:houses,id',
            'resident_id'        => 'required|exists:residents,id',
            'due_type_id'        => 'required|exists:due_types,id',
            'paid_at'            => 'required|date',
            'period_start_month' => 'required|integer|min:1|max:12',
            'period_start_year'  => 'required|integer|min:2020',
            'period_end_month'   => 'required|integer|min:1|max:12',
            'period_end_year'    => 'required|integer|min:2020',
            'notes'              => 'nullable|string',
        ]);

        $dueType     = DueType::findOrFail($data['due_type_id']);
        $billingIds  = [];
        $totalAmount = 0;

        DB::transaction(function () use ($data, $dueType, &$billingIds, &$totalAmount) {
            // Iterate months from period_start to period_end
            $startY = $data['period_start_year'];
            $startM = $data['period_start_month'];
            $endY   = $data['period_end_year'];
            $endM   = $data['period_end_month'];

            $y = $startY;
            $m = $startM;

            while ($y < $endY || ($y === $endY && $m <= $endM)) {
                $billing = Billing::firstOrCreate(
                    [
                        'house_id'      => $data['house_id'],
                        'due_type_id'   => $data['due_type_id'],
                        'billing_month' => $m,
                        'billing_year'  => $y,
                    ],
                    [
                        'resident_id' => $data['resident_id'],
                        'amount'      => $dueType->amount,
                        'status'      => 'belum',
                    ]
                );

                // Only count if not already paid
                if ($billing->status === 'belum') {
                    $billingIds[] = $billing->id;
                    $totalAmount += $billing->amount;
                }

                $m++;
                if ($m > 12) { $m = 1; $y++; }
            }

            // Create the payment record
            $payment = Payment::create(array_merge($data, ['amount' => $totalAmount]));

            // Mark billings as lunas
            if (count($billingIds) > 0) {
                Billing::whereIn('id', $billingIds)->update([
                    'status'     => 'lunas',
                    'payment_id' => $payment->id,
                    'paid_at'    => $data['paid_at'],
                ]);
            }
        });

        return response()->json(['message' => 'Pembayaran berhasil dicatat.', 'total' => $totalAmount], 201);
    }

    public function show(Payment $payment)
    {
        return response()->json($payment->load(['house', 'resident', 'dueType', 'billings']));
    }
}

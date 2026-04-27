<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Billing;
use App\Models\Expense;
use App\Models\House;
use App\Models\Resident;
use App\Models\Payment;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    /**
     * 12-month income vs expense summary (for chart)
     */
    public function yearlyChart(Request $request)
    {
        $year = $request->get('year', now()->year);

        // Calculate initial balance before this year
        $prevIncome = Payment::whereYear('paid_at', '<', $year)->sum('amount');
        $prevExpense = Expense::where('expense_year', '<', $year)
            ->sum('amount');
        $cumulativeBalance = $prevIncome - $prevExpense;

        $months = [];
        for ($m = 1; $m <= 12; $m++) {
            $income = Payment::whereYear('paid_at', $year)
                ->whereMonth('paid_at', $m)
                ->sum('amount');

            $expense = Expense::where('expense_year', $year)
                ->where('expense_month', $m)
                ->sum('amount');

            $cumulativeBalance += ($income - $expense);

            $months[] = [
                'month'   => $m,
                'label'   => date('M', mktime(0, 0, 0, $m, 1)),
                'income'  => (float) $income,
                'expense' => (float) $expense,
                'balance' => (float) $cumulativeBalance,
            ];
        }

        return response()->json(['year' => $year, 'data' => $months]);
    }

    /**
     * Monthly detail report: income breakdown + expense breakdown
     */
    public function monthlyDetail(Request $request)
    {
        $month = $request->get('month', now()->month);
        $year  = $request->get('year', now()->year);

        $billingsQuery = Payment::with(['house', 'resident', 'dueType'])
            ->whereYear('paid_at', $year);

        $expensesQuery = Expense::with('category')
            ->where('expense_year', $year);

        if ($month !== 'all') {
            $billingsQuery->whereMonth('paid_at', $month);
            $expensesQuery->where('expense_month', $month);
        }

        $billings = $billingsQuery->get();
        $expenses = $expensesQuery->get();

        $totalIncome  = $billings->sum('amount');
        $totalExpense = $expenses->sum('amount');
        $balance      = $totalIncome - $totalExpense;

        return response()->json([
            'month'         => $month,
            'year'          => $year,
            'total_income'  => (float) $totalIncome,
            'total_expense' => (float) $totalExpense,
            'balance'       => (float) $balance,
            'income_items'  => $billings,
            'expense_items' => $expenses,
        ]);
    }

    /**
     * Dashboard summary stats
     */
    public function dashboardStats()
    {
        $totalHouses     = House::count();
        $occupiedHouses  = House::where('status', 'dihuni')->count();
        $vacantHouses    = $totalHouses - $occupiedHouses;
        $totalResidents  = Resident::count();

        $thisMonth = now()->month;
        $thisYear  = now()->year;

        $totalIncome  = (float) Payment::sum('amount');
        $totalExpense = (float) Expense::sum('amount');

        $unpaidBillings = Billing::where('billing_month', $thisMonth)
            ->where('billing_year', $thisYear)
            ->where('status', 'belum')
            ->count();

        $totalHistoricalIncome = (float) Payment::sum('amount');
        $totalHistoricalExpense = (float) Expense::sum('amount');
        $currentBalance = $totalHistoricalIncome - $totalHistoricalExpense;

        return response()->json([
            'total_houses'    => $totalHouses,
            'occupied_houses' => $occupiedHouses,
            'vacant_houses'   => $vacantHouses,
            'total_residents' => $totalResidents,
            'monthly_income'  => $totalIncome,
            'monthly_expense' => $totalExpense,
            'balance'         => $currentBalance,
            'unpaid_billings' => $unpaidBillings,
        ]);
    }
}

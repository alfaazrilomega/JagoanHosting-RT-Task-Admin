<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        $query = Expense::with('category');

        if ($request->filled('month')) $query->where('expense_month', $request->month);
        if ($request->filled('year'))  $query->where('expense_year',  $request->year);

        return response()->json($query->orderByDesc('expense_date')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id' => 'required|exists:expense_categories,id',
            'description' => 'nullable|string',
            'amount'      => 'required|numeric|min:0',
            'expense_date'=> 'required|date',
        ]);

        $date = \Carbon\Carbon::parse($data['expense_date']);
        $data['expense_month'] = $date->month;
        $data['expense_year']  = $date->year;

        return response()->json(Expense::create($data)->load('category'), 201);
    }

    public function show(Expense $expense)
    {
        return response()->json($expense->load('category'));
    }

    public function update(Request $request, Expense $expense)
    {
        $data = $request->validate([
            'category_id' => 'sometimes|exists:expense_categories,id',
            'description' => 'nullable|string',
            'amount'      => 'sometimes|numeric|min:0',
            'expense_date'=> 'sometimes|date',
        ]);

        if (isset($data['expense_date'])) {
            $date = \Carbon\Carbon::parse($data['expense_date']);
            $data['expense_month'] = $date->month;
            $data['expense_year']  = $date->year;
        }

        $expense->update($data);
        return response()->json($expense->load('category'));
    }

    public function destroy(Expense $expense)
    {
        $expense->delete();
        return response()->json(['message' => 'Pengeluaran berhasil dihapus.']);
    }

    // Expense categories
    public function categories()
    {
        return response()->json(ExpenseCategory::all());
    }

    public function storeCategory(Request $request)
    {
        $data = $request->validate([
            'name'         => 'required|string|max:100|unique:expense_categories',
            'is_recurring' => 'required|boolean',
        ]);
        return response()->json(ExpenseCategory::create($data), 201);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DueType;
use Illuminate\Http\Request;

class DueTypeController extends Controller
{
    public function index()
    {
        return response()->json(DueType::where('is_active', true)->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'   => 'required|string|max:100|unique:due_types',
            'amount' => 'required|numeric|min:0',
        ]);
        return response()->json(DueType::create($data), 201);
    }

    public function update(Request $request, DueType $dueType)
    {
        $data = $request->validate([
            'name'      => 'sometimes|string|max:100|unique:due_types,name,' . $dueType->id,
            'amount'    => 'sometimes|numeric|min:0',
            'is_active' => 'sometimes|boolean',
        ]);
        $dueType->update($data);
        return response()->json($dueType);
    }
}

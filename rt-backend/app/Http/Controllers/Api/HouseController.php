<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\House;
use App\Models\HouseResident;
use App\Models\Resident;
use Illuminate\Http\Request;

class HouseController extends Controller
{
    public function index()
    {
        $houses = House::with([
            'houseResidents' => fn($q) => $q->where('is_active', true)->with('resident')
        ])->get();

        return response()->json($houses);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'house_number' => 'required|string|max:20|unique:houses',
            'address'      => 'required|string',
            'status'       => 'required|in:dihuni,tidak_dihuni',
            'notes'        => 'nullable|string',
        ]);

        return response()->json(House::create($data), 201);
    }

    public function show(House $house)
    {
        $house->load([
            'houseResidents.resident',
            'billings.dueType',
            'billings.resident',
            'billings.payment',
        ]);
        return response()->json($house);
    }

    public function update(Request $request, House $house)
    {
        $data = $request->validate([
            'house_number' => 'sometimes|string|max:20|unique:houses,house_number,' . $house->id,
            'address'      => 'sometimes|string',
            'status'       => 'sometimes|in:dihuni,tidak_dihuni',
            'notes'        => 'nullable|string',
        ]);

        $house->update($data);
        return response()->json($house);
    }

    public function assignResident(Request $request, House $house)
    {
        $data = $request->validate([
            'resident_id' => 'required|exists:residents,id',
            'start_date'  => 'required|date',
        ]);

        // Deactivate any current active occupant of this house
        HouseResident::where('house_id', $house->id)
            ->where('is_active', true)
            ->update(['is_active' => false, 'end_date' => $data['start_date']]);

        // Also deactivate resident's old house assignment
        HouseResident::where('resident_id', $data['resident_id'])
            ->where('is_active', true)
            ->update(['is_active' => false, 'end_date' => $data['start_date']]);

        $assignment = HouseResident::create([
            'house_id'    => $house->id,
            'resident_id' => $data['resident_id'],
            'start_date'  => $data['start_date'],
            'is_active'   => true,
        ]);

        $house->update(['status' => 'dihuni']);

        return response()->json($assignment->load('resident'), 201);
    }

    public function removeResident(Request $request, House $house)
    {
        $data = $request->validate([
            'end_date' => 'required|date',
        ]);

        HouseResident::where('house_id', $house->id)
            ->where('is_active', true)
            ->update(['is_active' => false, 'end_date' => $data['end_date']]);

        $house->update(['status' => 'tidak_dihuni']);

        return response()->json(['message' => 'Penghuni berhasil dilepas dari rumah.']);
    }

    public function history(House $house)
    {
        $history = HouseResident::with('resident')
            ->where('house_id', $house->id)
            ->orderByDesc('start_date')
            ->get();

        return response()->json($history);
    }
}

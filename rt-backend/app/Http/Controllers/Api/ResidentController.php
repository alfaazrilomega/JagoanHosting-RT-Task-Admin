<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resident;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ResidentController extends Controller
{
    public function index(Request $request)
    {
        $query = Resident::with([
            'houseResidents' => fn($q) => $q->where('is_active', true)->with('house')
        ]);

        if ($request->has('type')) {
            $query->where('resident_type', $request->type);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name'      => 'required|string|max:255',
            'ktp_photo'      => 'nullable|image|max:2048',
            'resident_type'  => 'required|in:tetap,kontrak',
            'phone'          => 'required|string|max:20',
            'is_married'     => 'required|in:0,1',
            'contract_start' => 'nullable|date|required_if:resident_type,kontrak',
            'contract_end'   => 'nullable|date|after:contract_start',
        ]);

        // Cast is_married to proper boolean integer
        $data['is_married'] = (int) $data['is_married'];

        if ($request->hasFile('ktp_photo')) {
            $data['ktp_photo'] = $request->file('ktp_photo')->store('ktp', 'public');
        }

        return response()->json(Resident::create($data), 201);
    }

    public function show(Resident $resident)
    {
        $resident->load([
            'houseResidents.house',
            'billings.dueType',
            'billings.house',
            'payments.dueType',
        ]);
        return response()->json($resident);
    }

    public function update(Request $request, Resident $resident)
    {
        $data = $request->validate([
            'full_name'      => 'sometimes|string|max:255',
            'ktp_photo'      => 'nullable|image|max:2048',
            'resident_type'  => 'sometimes|in:tetap,kontrak',
            'phone'          => 'sometimes|string|max:20',
            'is_married'     => 'sometimes|in:0,1',
            'contract_start' => 'nullable|date',
            'contract_end'   => 'nullable|date|after:contract_start',
        ]);

        if (array_key_exists('is_married', $data)) {
            $data['is_married'] = (int) $data['is_married'];
        }

        if ($request->hasFile('ktp_photo')) {
            // Delete old photo
            if ($resident->ktp_photo) {
                Storage::disk('public')->delete($resident->ktp_photo);
            }
            $data['ktp_photo'] = $request->file('ktp_photo')->store('ktp', 'public');
        }

        $resident->update($data);
        return response()->json($resident);
    }

    public function destroy(Resident $resident)
    {
        if ($resident->ktp_photo) {
            Storage::disk('public')->delete($resident->ktp_photo);
        }
        $resident->delete();
        return response()->json(['message' => 'Penghuni berhasil dihapus.']);
    }
}

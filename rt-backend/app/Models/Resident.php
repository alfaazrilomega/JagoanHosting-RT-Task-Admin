<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Resident extends Model
{
    use HasFactory;

    protected $fillable = [
        'full_name', 'ktp_photo', 'resident_type',
        'phone', 'is_married', 'contract_start', 'contract_end'
    ];

    protected $casts = [
        'is_married' => 'boolean',
        'contract_start' => 'date',
        'contract_end' => 'date',
    ];

    public function houseResidents()
    {
        return $this->hasMany(HouseResident::class);
    }

    public function activeHouse()
    {
        return $this->hasOneThrough(
            House::class,
            HouseResident::class,
            'resident_id',
            'id',
            'id',
            'house_id'
        )->where('house_residents.is_active', true);
    }

    public function billings()
    {
        return $this->hasMany(Billing::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}

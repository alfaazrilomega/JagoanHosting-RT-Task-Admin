<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class House extends Model
{
    use HasFactory;

    protected $fillable = ['house_number', 'address', 'status', 'notes'];

    public function houseResidents()
    {
        return $this->hasMany(HouseResident::class);
    }

    public function activeResident()
    {
        return $this->hasOneThrough(
            Resident::class,
            HouseResident::class,
            'house_id',
            'id',
            'id',
            'resident_id'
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

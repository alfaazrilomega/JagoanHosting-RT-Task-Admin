<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Billing extends Model
{
    use HasFactory;

    protected $fillable = [
        'house_id', 'resident_id', 'due_type_id',
        'billing_month', 'billing_year', 'amount',
        'status', 'payment_id', 'paid_at', 'notes'
    ];

    protected $casts = [
        'paid_at' => 'datetime',
        'amount' => 'decimal:2',
    ];

    public function house()
    {
        return $this->belongsTo(House::class);
    }

    public function resident()
    {
        return $this->belongsTo(Resident::class);
    }

    public function dueType()
    {
        return $this->belongsTo(DueType::class);
    }

    public function payment()
    {
        return $this->belongsTo(Payment::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'house_id', 'resident_id', 'due_type_id', 'amount', 'paid_at',
        'period_start_month', 'period_start_year',
        'period_end_month', 'period_end_year', 'notes'
    ];

    protected $casts = [
        'paid_at' => 'date',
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

    public function billings()
    {
        return $this->hasMany(Billing::class);
    }
}

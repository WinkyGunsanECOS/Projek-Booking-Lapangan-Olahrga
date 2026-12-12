<?php

namespace App\Models;

use App\Models\Concerns\SerializesDatesInJakarta;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Sport extends Model
{
    use SerializesDatesInJakarta;
    protected $fillable = ['name', 'slug', 'description'];

    public function fields(): HasMany
    {
        return $this->hasMany(Field::class);
    }
}
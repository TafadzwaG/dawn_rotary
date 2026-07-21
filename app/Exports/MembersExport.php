<?php

declare(strict_types=1);

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;

final class MembersExport implements FromCollection, WithHeadings
{
    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    public function __construct(
        private readonly Collection $rows,
    ) {}

    public function collection(): Collection
    {
        return $this->rows;
    }

    /**
     * @return list<string>
     */
    public function headings(): array
    {
        return [
            'Official Member ID',
            'Full Name',
            'First Name',
            'Last Name',
            'Family Listing',
            'Club',
            'Member Type',
            'Status',
            'Member Since',
            'Classification',
            'Occupation',
            'Email',
            'Cell Phone',
            'Home Phone',
            'Office Phone',
            'Fax',
            'Text Message',
            'Home Address',
            'Organisation',
            'Position',
            'Business Address',
            'Birthday',
            'Anniversary',
        ];
    }
}

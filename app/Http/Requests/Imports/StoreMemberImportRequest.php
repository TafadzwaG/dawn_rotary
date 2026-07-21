<?php

declare(strict_types=1);

namespace App\Http\Requests\Imports;

use App\Enums\ImportStatus;
use App\Models\ImportBatch;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreMemberImportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', ImportBatch::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'import_batch_id' => [
                'required',
                'integer',
                Rule::exists('import_batches', 'id')->where(fn ($query) => $query->where('status', ImportStatus::Pending->value)),
            ],
            'duplicate_action' => ['required', 'string', Rule::in(['skip', 'update_existing', 'review_manually'])],
        ];
    }
}

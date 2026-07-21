<?php

declare(strict_types=1);

namespace App\Http\Requests\Members;

use App\Enums\DocumentType;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberDocument;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UploadMemberDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Member $member */
        $member = $this->route('member');

        return $this->user()?->can('create', new MemberDocument(['member_id' => $member->id])) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'max:10240', 'mimes:pdf,doc,docx,jpg,png'],
            'document_type' => ['required', 'string', Rule::in(DocumentType::values())],
            'title' => ['required', 'string', 'max:255'],
            'visibility' => ['required', 'string', Rule::in(VisibilityLevel::values())],
        ];
    }
}

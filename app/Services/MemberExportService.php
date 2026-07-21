<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ContactType;
use App\Exports\MembersExport;
use App\Models\Member;
use App\Models\User;
use Maatwebsite\Excel\Excel as ExcelFormat;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

final class MemberExportService
{
    public function __construct(
        private readonly MemberSearchService $searchService,
        private readonly MemberPrivacyService $privacyService,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function export(User $user, array $filters, string $format = 'xlsx'): BinaryFileResponse
    {
        $members = $this->searchService
            ->buildFilteredQuery($user, $filters)
            ->get();

        $rows = $members->map(function (Member $member) use ($user): array {
            $payload = $this->privacyService->forDirectory($user, $member);

            return $this->flattenMemberPayload($payload);
        });

        activity()
            ->causedBy($user)
            ->withProperties([
                'format' => $format,
                'filters' => $filters,
                'count' => $rows->count(),
            ])
            ->log('member.exported');

        $writerType = strtolower($format) === 'csv' ? ExcelFormat::CSV : ExcelFormat::XLSX;
        $extension = strtolower($format) === 'csv' ? 'csv' : 'xlsx';
        $filename = 'members-'.now()->format('Y-m-d-His').'.'.$extension;

        return Excel::download(new MembersExport($rows), $filename, $writerType);
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<int, string|null>
     */
    private function flattenMemberPayload(array $payload): array
    {
        /** @var list<array<string, mixed>> $contacts */
        $contacts = is_array($payload['contacts'] ?? null) ? $payload['contacts'] : [];

        /** @var list<array<string, mixed>> $addresses */
        $addresses = is_array($payload['addresses'] ?? null) ? $payload['addresses'] : [];

        /** @var list<array<string, mixed>> $employments */
        $employments = is_array($payload['employments'] ?? null) ? $payload['employments'] : [];

        $currentEmployment = collect($employments)->first(
            fn (array $employment): bool => (bool) ($employment['is_current'] ?? false),
        ) ?? ($employments[0] ?? null);

        return [
            $this->stringValue($payload['official_member_id'] ?? null),
            $this->stringValue($payload['full_name'] ?? null),
            $this->stringValue($payload['first_name'] ?? null),
            $this->stringValue($payload['last_name'] ?? null),
            $this->stringValue($payload['family_listing'] ?? null),
            $this->stringValue(is_array($payload['club'] ?? null) ? ($payload['club']['name'] ?? null) : null),
            $this->stringValue($payload['member_type_label'] ?? $payload['member_type'] ?? null),
            $this->stringValue($payload['status_label'] ?? $payload['status'] ?? null),
            $this->stringValue($payload['member_since'] ?? null),
            $this->stringValue(is_array($payload['classification'] ?? null) ? ($payload['classification']['name'] ?? null) : null),
            $this->stringValue($payload['occupation'] ?? null),
            $this->contactValue($contacts, ContactType::Email),
            $this->contactValue($contacts, ContactType::CellPhone),
            $this->contactValue($contacts, ContactType::HomePhone),
            $this->contactValue($contacts, ContactType::OfficePhone),
            $this->contactValue($contacts, ContactType::Fax),
            $this->contactValue($contacts, ContactType::TextMessage),
            $this->formatAddress($addresses),
            $this->stringValue(is_array($currentEmployment) ? ($currentEmployment['organisation_name'] ?? null) : null),
            $this->stringValue(is_array($currentEmployment) ? ($currentEmployment['position'] ?? null) : null),
            $this->stringValue(is_array($currentEmployment) ? ($currentEmployment['business_address'] ?? null) : null),
            $this->formatMonthDay($payload['birthday_month'] ?? null, $payload['birthday_day'] ?? null),
            $this->formatMonthDay($payload['anniversary_month'] ?? null, $payload['anniversary_day'] ?? null),
        ];
    }

    /**
     * @param  list<array<string, mixed>>  $contacts
     */
    private function contactValue(array $contacts, ContactType $type): ?string
    {
        foreach ($contacts as $contact) {
            if (($contact['contact_type'] ?? null) === $type->value) {
                return $this->stringValue($contact['contact_value'] ?? null);
            }
        }

        return null;
    }

    /**
     * @param  list<array<string, mixed>>  $addresses
     */
    private function formatAddress(array $addresses): ?string
    {
        $homeAddress = collect($addresses)->first(
            fn (array $address): bool => ($address['address_type'] ?? null) === 'home',
        ) ?? ($addresses[0] ?? null);

        if (! is_array($homeAddress)) {
            return null;
        }

        $parts = array_filter([
            $homeAddress['address_line_1'] ?? null,
            $homeAddress['address_line_2'] ?? null,
            $homeAddress['suburb'] ?? null,
            $homeAddress['city'] ?? null,
            $homeAddress['province'] ?? null,
            $homeAddress['postal_code'] ?? null,
            $homeAddress['country'] ?? null,
        ], fn (mixed $part): bool => is_string($part) && trim($part) !== '');

        if ($parts === []) {
            return null;
        }

        return implode(', ', $parts);
    }

    private function formatMonthDay(mixed $month, mixed $day): ?string
    {
        if (! is_numeric($month) || ! is_numeric($day)) {
            return null;
        }

        return sprintf('%02d/%02d', (int) $month, (int) $day);
    }

    private function stringValue(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $string = trim((string) $value);

        return $string === '' ? null : $string;
    }
}

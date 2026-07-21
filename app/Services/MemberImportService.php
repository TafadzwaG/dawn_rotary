<?php

declare(strict_types=1);

namespace App\Services;

use App\Actions\Members\CreateMemberAction;
use App\Actions\Members\UpdateMemberAction;
use App\Enums\AddressType;
use App\Enums\ContactType;
use App\Enums\ImportStatus;
use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Enums\VisibilityLevel;
use App\Jobs\ProcessMemberImport;
use App\Models\Classification;
use App\Models\Club;
use App\Models\ImportBatch;
use App\Models\ImportError;
use App\Models\Member;
use App\Models\User;
use App\Support\ExcelDateParser;
use App\Support\MemberNameParser;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;
use Throwable;

final class MemberImportService
{
    /**
     * @var array<string, list<string>>
     */
    public const COLUMN_ALIASES = [
        'full_name' => ['full name', 'name', 'member name', 'fullname', 'full_name'],
        'family_listing' => ['additional / family listing', 'family listing', 'family', 'family_listing', 'additional family listing'],
        'home_address' => ['home address', 'address', 'home', 'home_address'],
        'organisation' => ['company / organisation', 'company / organization', 'organisation', 'organization', 'company', 'employer'],
        'position' => ['position / role', 'position', 'title', 'job title', 'role'],
        'business_address' => ['business address', 'work address', 'office address', 'business_address'],
        'home_phone' => ['home phone', 'home tel', 'home_phone'],
        'office_phone' => ['office phone', 'work phone', 'office_phone'],
        'cell_phone' => ['cell phone', 'mobile', 'cell', 'cell_phone', 'mobile phone'],
        'text_message' => ['text message', 'sms', 'text_message'],
        'fax' => ['fax', 'fax number'],
        'email' => ['email', 'e-mail', 'email address'],
        'club' => ['club', 'club name', 'rotary club'],
        'member_type' => ['member type', 'type', 'member_type'],
        'member_since' => ['member since', 'joined', 'join date', 'member_since'],
        'official_member_id' => ['member id', 'official member id', 'id', 'member number', 'official_member_id'],
        'birthday' => ['birthday', 'birth date', 'dob', 'date of birth'],
        'anniversary' => ['anniversary', 'membership anniversary'],
        'classification' => ['classification', 'class', 'vocational classification'],
        'occupation' => ['occupation', 'profession', 'vocation'],
        'ice_name' => ['ice contact name', 'ice name', 'emergency contact', 'in case of emergency name', 'ice_name'],
        'ice_address' => ['ice contact address', 'ice address', 'emergency address', 'ice_address'],
        'ice_phone' => ['ice contact phone', 'ice phone', 'emergency phone', 'ice_phone'],
        'privacy' => ['privacy / visibility', 'privacy', 'privacy settings', 'directory privacy', 'visibility'],
    ];

    public function __construct(
        private readonly CreateMemberAction $createMemberAction,
        private readonly UpdateMemberAction $updateMemberAction,
        private readonly DuplicateMemberService $duplicateMemberService,
    ) {}

    /**
     * @return array{
     *     batch_id: int,
     *     file_name: string,
     *     headings: list<string>,
     *     mapped_columns: array<string, string|null>,
     *     sample_rows: list<array<string, mixed>>,
     *     validation_issues_count: int,
     *     total_rows: int
     * }
     */
    public function preview(User $user, UploadedFile $file): array
    {
        Gate::forUser($user)->authorize('create', ImportBatch::class);

        $uuid = (string) Str::uuid();
        $storedPath = 'imports/'.$uuid.'.xlsx';

        Storage::disk('local')->putFileAs('imports', $file, $uuid.'.xlsx');

        $spreadsheet = $this->readSpreadsheet(Storage::disk('local')->path($storedPath));
        $mappedColumns = $this->mapColumns($spreadsheet['headings']);
        $validationIssuesCount = 0;

        foreach ($spreadsheet['rows'] as $row) {
            if ($this->validateRow($row['data'], $mappedColumns, $user) !== []) {
                $validationIssuesCount++;
            }
        }

        $batch = ImportBatch::query()->create([
            'file_name' => $file->getClientOriginalName(),
            'stored_file_path' => $storedPath,
            'status' => ImportStatus::Pending,
            'total_rows' => count($spreadsheet['rows']),
            'valid_rows' => count($spreadsheet['rows']) - $validationIssuesCount,
            'imported_by' => $user->id,
            'options' => [
                'club_id' => $user->club_id,
                'mapped_columns' => $mappedColumns,
                'headings' => $spreadsheet['headings'],
            ],
        ]);

        $sampleRows = array_slice(
            array_map(
                fn (array $row): array => $this->formatPreviewRow($row, $mappedColumns),
                $spreadsheet['rows'],
            ),
            0,
            20,
        );

        return [
            'batch_id' => $batch->id,
            'file_name' => $batch->file_name,
            'headings' => $spreadsheet['headings'],
            'mapped_columns' => $mappedColumns,
            'sample_rows' => $sampleRows,
            'validation_issues_count' => $validationIssuesCount,
            'total_rows' => count($spreadsheet['rows']),
        ];
    }

    /**
     * Seed/import helper for local files (e.g. database seeders).
     *
     * @return array{created: int, updated: int, skipped: int, failed: int, errors: list<string>}
     */
    public function importLocalFile(User $user, string $absolutePath, string $duplicateAction = 'skip', ?string $sheet = 'Members Directory'): array
    {
        $spreadsheet = $this->readSpreadsheet($absolutePath, $sheet);
        $mappedColumns = $this->mapColumns($spreadsheet['headings']);

        $created = 0;
        $updated = 0;
        $skipped = 0;
        $failed = 0;
        /** @var list<string> $errors */
        $errors = [];

        foreach ($spreadsheet['rows'] as $row) {
            $validationIssues = $this->validateRow($row['data'], $mappedColumns, $user);

            if ($validationIssues !== []) {
                $failed++;
                $errors[] = 'Row '.$row['row_number'].': '.implode('; ', $validationIssues);

                continue;
            }

            try {
                $memberData = $this->mapRowToMemberData($row['data'], $mappedColumns, $user);
                $duplicate = $this->findDuplicate($memberData);

                if ($duplicate !== null) {
                    if ($duplicateAction === 'update_existing') {
                        $this->updateMemberAction->execute($user, $duplicate, $memberData);
                        $updated++;
                    } else {
                        $skipped++;
                    }

                    continue;
                }

                $this->createMemberAction->execute($user, $memberData);
                $created++;
            } catch (Throwable $exception) {
                $failed++;
                $errors[] = 'Row '.$row['row_number'].': '.$exception->getMessage();
            }
        }

        return compact('created', 'updated', 'skipped', 'failed', 'errors');
    }

    public function confirm(User $user, ImportBatch $batch, string $duplicateAction): ImportBatch
    {
        Gate::forUser($user)->authorize('create', ImportBatch::class);
        Gate::forUser($user)->authorize('view', $batch);

        abort_unless($batch->status === ImportStatus::Pending, 422, 'This import batch has already been processed.');

        $options = $batch->options ?? [];
        $options['duplicate_action'] = $duplicateAction;

        $batch->update([
            'status' => ImportStatus::Ready,
            'options' => $options,
        ]);

        ProcessMemberImport::dispatch($batch);

        return $batch->fresh();
    }

    public function processBatch(ImportBatch $batch): void
    {
        $batch->loadMissing('importer');

        $user = $batch->importer;

        if ($user === null || ! Gate::forUser($user)->allows('create', ImportBatch::class)) {
            $batch->update([
                'status' => ImportStatus::Failed,
                'failure_message' => 'Import permission is no longer available for this user.',
                'completed_at' => now(),
            ]);

            return;
        }

        $batch->update([
            'status' => ImportStatus::Processing,
            'started_at' => now(),
        ]);

        $storedPath = $batch->stored_file_path;

        if ($storedPath === null || ! Storage::disk('local')->exists($storedPath)) {
            $batch->update([
                'status' => ImportStatus::Failed,
                'failure_message' => 'Import file could not be found.',
                'completed_at' => now(),
            ]);

            return;
        }

        $spreadsheet = $this->readSpreadsheet(Storage::disk('local')->path($storedPath));
        $mappedColumns = $batch->options['mapped_columns'] ?? $this->mapColumns($spreadsheet['headings']);
        $duplicateAction = (string) ($batch->options['duplicate_action'] ?? 'review_manually');

        $successfulRows = 0;
        $failedRows = 0;
        $skippedRows = 0;
        $updatedRows = 0;
        $duplicateRows = 0;
        $validRows = 0;

        foreach ($spreadsheet['rows'] as $row) {
            $rowNumber = $row['row_number'];
            $rawData = $row['data'];
            $validationIssues = $this->validateRow($rawData, $mappedColumns, $user);

            if ($validationIssues !== []) {
                $failedRows++;
                $this->recordError(
                    batch: $batch,
                    rowNumber: $rowNumber,
                    rawData: $rawData,
                    mappedColumns: $mappedColumns,
                    errorCode: 'validation_failed',
                    errorMessage: implode('; ', $validationIssues),
                );

                continue;
            }

            $validRows++;

            try {
                $memberData = $this->mapRowToMemberData($rawData, $mappedColumns, $user);
                $duplicate = $this->findDuplicate($memberData);

                if ($duplicate !== null) {
                    $duplicateRows++;

                    $result = $this->handleDuplicate(
                        batch: $batch,
                        user: $user,
                        duplicate: $duplicate,
                        memberData: $memberData,
                        rawData: $rawData,
                        mappedColumns: $mappedColumns,
                        rowNumber: $rowNumber,
                        duplicateAction: $duplicateAction,
                    );

                    match ($result) {
                        'skipped' => $skippedRows++,
                        'updated' => $updatedRows++,
                        'failed' => $failedRows++,
                        'review' => null,
                        'created' => $successfulRows++,
                        default => null,
                    };

                    continue;
                }

                $this->createMemberAction->execute($user, $memberData);
                $successfulRows++;
            } catch (Throwable $exception) {
                $failedRows++;
                $this->recordError(
                    batch: $batch,
                    rowNumber: $rowNumber,
                    rawData: $rawData,
                    mappedColumns: $mappedColumns,
                    errorCode: 'create_failed',
                    errorMessage: $exception->getMessage(),
                );
            }
        }

        $batch->update([
            'status' => $failedRows > 0
                ? ImportStatus::CompletedWithErrors
                : ImportStatus::Completed,
            'total_rows' => count($spreadsheet['rows']),
            'valid_rows' => $validRows,
            'successful_rows' => $successfulRows,
            'failed_rows' => $failedRows,
            'skipped_rows' => $skippedRows,
            'updated_rows' => $updatedRows,
            'duplicate_rows' => $duplicateRows,
            'completed_at' => now(),
        ]);
    }

    /**
     * @return array{headings: list<string>, rows: list<array{row_number: int, data: array<string, mixed>}>}
     */
    public function readPath(string $path, ?string $preferredSheet = 'Members Directory'): array
    {
        return $this->readSpreadsheet($path, $preferredSheet);
    }

    private function readSpreadsheet(string $path, ?string $preferredSheet = 'Members Directory'): array
    {
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($path);
        $sheet = null;

        if ($preferredSheet !== null) {
            foreach ($spreadsheet->getSheetNames() as $sheetName) {
                if (strcasecmp($sheetName, $preferredSheet) === 0) {
                    $sheet = $spreadsheet->getSheetByName($sheetName);
                    break;
                }
            }
        }

        $sheet ??= $spreadsheet->getActiveSheet();
        $matrix = $sheet->toArray(null, true, true, false);

        if ($matrix === []) {
            return [
                'headings' => [],
                'rows' => [],
            ];
        }

        $rawHeadings = $matrix[0] ?? [];
        /** @var list<string> $headings */
        $headings = array_values(array_map(
            static fn (mixed $heading): string => trim((string) $heading),
            $rawHeadings,
        ));

        $rows = [];

        foreach (array_slice($matrix, 1) as $index => $row) {
            /** @var array<string, mixed> $assoc */
            $assoc = [];

            foreach ($headings as $columnIndex => $heading) {
                if ($heading === '') {
                    continue;
                }

                $assoc[$heading] = is_array($row) ? ($row[$columnIndex] ?? null) : null;
            }

            if ($this->rowIsEmpty($assoc)) {
                continue;
            }

            $rows[] = [
                'row_number' => $index + 2,
                'data' => $assoc,
            ];
        }

        return [
            'headings' => $headings,
            'rows' => $rows,
        ];
    }

    /**
     * @param  list<string>  $headings
     * @return array<string, string|null>
     */
    private function mapColumns(array $headings): array
    {
        /** @var array<string, string|null> $mapped */
        $mapped = [];

        foreach (array_keys(self::COLUMN_ALIASES) as $field) {
            $mapped[$field] = null;
        }

        foreach ($headings as $heading) {
            $normalizedHeading = $this->normalizeHeading($heading);

            foreach (self::COLUMN_ALIASES as $field => $aliases) {
                if ($mapped[$field] !== null) {
                    continue;
                }

                $fieldAliases = array_merge(
                    $aliases,
                    [$this->normalizeHeading(str_replace('_', ' ', $field))],
                );

                if (in_array($normalizedHeading, $fieldAliases, true)) {
                    $mapped[$field] = $heading;
                }
            }
        }

        return $mapped;
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return list<string>
     */
    private function validateRow(array $row, array $mappedColumns, User $user): array
    {
        $issues = [];

        $fullName = $this->cellValue($row, $mappedColumns, 'full_name');

        if ($fullName === null || trim($fullName) === '') {
            $issues[] = 'Full name is required.';
        }

        $clubValue = $this->cellValue($row, $mappedColumns, 'club');
        $clubId = $this->resolveClubId($clubValue, $user);

        if ($clubId === null) {
            $issues[] = 'Club could not be resolved.';
        }

        $memberType = $this->cellValue($row, $mappedColumns, 'member_type');

        if ($memberType !== null && MemberType::tryFrom(strtolower(trim($memberType))) === null) {
            $issues[] = 'Member type is invalid.';
        }

        return $issues;
    }

    /**
     * @param  array{row_number: int, data: array<string, mixed>}  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return array<string, mixed>
     */
    private function formatPreviewRow(array $row, array $mappedColumns): array
    {
        $values = [];

        foreach ($mappedColumns as $field => $heading) {
            if ($heading === null) {
                $values[$field] = null;

                continue;
            }

            $values[$field] = $row['data'][$heading] ?? null;
        }

        return [
            'row_number' => $row['row_number'],
            'values' => $values,
        ];
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return array<string, mixed>
     */
    private function mapRowToMemberData(array $row, array $mappedColumns, User $user): array
    {
        $fullName = trim((string) $this->cellValue($row, $mappedColumns, 'full_name'));
        $nameParts = MemberNameParser::parse($fullName);
        $clubId = $this->resolveClubId($this->cellValue($row, $mappedColumns, 'club'), $user);
        $classificationId = $this->resolveClassificationId($this->cellValue($row, $mappedColumns, 'classification'));
        $birthday = ExcelDateParser::parse($this->cellValue($row, $mappedColumns, 'birthday'));
        $anniversary = ExcelDateParser::parse($this->cellValue($row, $mappedColumns, 'anniversary'));

        $data = [
            'club_id' => $clubId,
            'classification_id' => $classificationId,
            'official_member_id' => $this->nullableString($this->cellValue($row, $mappedColumns, 'official_member_id')),
            'first_name' => $nameParts['first_name'],
            'middle_name' => $nameParts['middle_name'],
            'last_name' => $nameParts['last_name'],
            'family_listing' => $this->nullableString($this->cellValue($row, $mappedColumns, 'family_listing')),
            'member_type' => $this->resolveMemberType($this->cellValue($row, $mappedColumns, 'member_type'))->value,
            'status' => MemberStatus::Active->value,
            'member_since' => $this->parseDateValue($this->cellValue($row, $mappedColumns, 'member_since')),
            'birthday_month' => $birthday[0] ?? null,
            'birthday_day' => $birthday[1] ?? null,
            'anniversary_month' => $anniversary[0] ?? null,
            'anniversary_day' => $anniversary[1] ?? null,
            'occupation' => $this->nullableString($this->cellValue($row, $mappedColumns, 'occupation')),
            'contacts' => $this->mapContacts($row, $mappedColumns),
            'addresses' => $this->mapAddresses($row, $mappedColumns),
            'employments' => $this->mapEmployments($row, $mappedColumns),
            'emergency_contacts' => $this->mapEmergencyContacts($row, $mappedColumns),
            'privacy' => $this->mapPrivacy($this->cellValue($row, $mappedColumns, 'privacy')),
        ];

        if ($data['official_member_id'] === null) {
            $data['official_member_id'] = 'IMP-'.Str::upper(Str::random(8));
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $memberData
     */
    private function findDuplicate(array $memberData): ?Member
    {
        $officialMemberId = $memberData['official_member_id'] ?? null;

        if (is_string($officialMemberId) && trim($officialMemberId) !== '') {
            $duplicate = $this->duplicateMemberService->findByOfficialMemberId($officialMemberId);

            if ($duplicate !== null) {
                return $duplicate;
            }
        }

        foreach ($memberData['contacts'] ?? [] as $contact) {
            if (($contact['contact_type'] ?? null) === ContactType::Email->value) {
                $matches = $this->duplicateMemberService->findByEmail((string) $contact['contact_value']);

                if ($matches->isNotEmpty()) {
                    return $matches->first();
                }
            }
        }

        foreach ($memberData['contacts'] ?? [] as $contact) {
            if (in_array($contact['contact_type'] ?? null, [
                ContactType::CellPhone->value,
                ContactType::HomePhone->value,
                ContactType::OfficePhone->value,
            ], true)) {
                $matches = $this->duplicateMemberService->findByPhone((string) $contact['contact_value']);

                if ($matches->isNotEmpty()) {
                    return $matches->first();
                }
            }
        }

        if (isset($memberData['club_id'], $memberData['first_name'], $memberData['last_name'])) {
            $matches = $this->duplicateMemberService->findByNameAndClub(
                (string) $memberData['first_name'],
                (string) $memberData['last_name'],
                (int) $memberData['club_id'],
            );

            if ($matches->isNotEmpty()) {
                return $matches->first();
            }
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $memberData
     * @param  array<string, mixed>  $rawData
     * @param  array<string, string|null>  $mappedColumns
     */
    private function handleDuplicate(
        ImportBatch $batch,
        User $user,
        Member $duplicate,
        array $memberData,
        array $rawData,
        array $mappedColumns,
        int $rowNumber,
        string $duplicateAction,
    ): string {
        return match ($duplicateAction) {
            'skip' => 'skipped',
            'update_existing' => $this->updateExistingMember(
                $user,
                $duplicate,
                $memberData,
                $batch,
                $rowNumber,
                $rawData,
                $mappedColumns,
            ) ? 'updated' : 'failed',
            default => $this->recordDuplicateForReview(
                batch: $batch,
                rowNumber: $rowNumber,
                rawData: $rawData,
                mappedColumns: $mappedColumns,
                duplicate: $duplicate,
            ) ? 'review' : 'review',
        };
    }

    /**
     * @param  array<string, mixed>  $memberData
     * @param  array<string, mixed>  $rawData
     * @param  array<string, string|null>  $mappedColumns
     */
    private function updateExistingMember(
        User $user,
        Member $member,
        array $memberData,
        ImportBatch $batch,
        int $rowNumber,
        array $rawData,
        array $mappedColumns,
    ): bool {
        try {
            $this->updateMemberAction->execute($user, $member, $memberData);

            return true;
        } catch (Throwable $exception) {
            $this->recordError(
                batch: $batch,
                rowNumber: $rowNumber,
                rawData: $rawData,
                mappedColumns: $mappedColumns,
                errorCode: 'update_failed',
                errorMessage: $exception->getMessage(),
                officialMemberId: $member->official_member_id,
                memberName: $member->full_name,
            );

            return false;
        }
    }

    /**
     * @param  array<string, mixed>  $rawData
     * @param  array<string, string|null>  $mappedColumns
     */
    private function recordDuplicateForReview(
        ImportBatch $batch,
        int $rowNumber,
        array $rawData,
        array $mappedColumns,
        Member $duplicate,
    ): bool {
        $this->recordError(
            batch: $batch,
            rowNumber: $rowNumber,
            rawData: $rawData,
            mappedColumns: $mappedColumns,
            errorCode: 'duplicate_review',
            errorMessage: 'Potential duplicate member found (ID: '.$duplicate->official_member_id.').',
            officialMemberId: $duplicate->official_member_id,
            memberName: $duplicate->full_name,
            resolutionStatus: 'pending_review',
        );

        return true;
    }

    /**
     * @param  array<string, mixed>  $rawData
     * @param  array<string, string|null>  $mappedColumns
     */
    private function recordError(
        ImportBatch $batch,
        int $rowNumber,
        array $rawData,
        array $mappedColumns,
        string $errorCode,
        string $errorMessage,
        ?string $officialMemberId = null,
        ?string $memberName = null,
        ?string $resolutionStatus = null,
    ): void {
        ImportError::query()->create([
            'import_batch_id' => $batch->id,
            'row_number' => $rowNumber,
            'official_member_id' => $officialMemberId ?? $this->nullableString($this->cellValue($rawData, $mappedColumns, 'official_member_id')),
            'member_name' => $memberName ?? $this->nullableString($this->cellValue($rawData, $mappedColumns, 'full_name')),
            'error_code' => $errorCode,
            'error_message' => $errorMessage,
            'raw_data' => $rawData,
            'resolution_status' => $resolutionStatus,
        ]);
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return list<array<string, mixed>>
     */
    private function mapContacts(array $row, array $mappedColumns): array
    {
        $contacts = [];

        foreach ([
            'home_phone' => ContactType::HomePhone,
            'office_phone' => ContactType::OfficePhone,
            'cell_phone' => ContactType::CellPhone,
            'text_message' => ContactType::TextMessage,
            'fax' => ContactType::Fax,
            'email' => ContactType::Email,
        ] as $field => $type) {
            $value = $this->nullableString($this->cellValue($row, $mappedColumns, $field));

            if ($value === null) {
                continue;
            }

            $contacts[] = [
                'contact_type' => $type->value,
                'contact_value' => $value,
                'is_primary' => $type === ContactType::Email,
                'visibility' => VisibilityLevel::ClubMembers->value,
            ];
        }

        return $contacts;
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return list<array<string, mixed>>
     */
    private function mapAddresses(array $row, array $mappedColumns): array
    {
        $homeAddress = $this->nullableString($this->cellValue($row, $mappedColumns, 'home_address'));

        if ($homeAddress === null) {
            return [];
        }

        return [[
            'address_type' => AddressType::Home->value,
            'address_line_1' => $homeAddress,
            'is_primary' => true,
            'visibility' => VisibilityLevel::ClubOfficers->value,
        ]];
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return list<array<string, mixed>>
     */
    private function mapEmployments(array $row, array $mappedColumns): array
    {
        $organisation = $this->nullableString($this->cellValue($row, $mappedColumns, 'organisation'));
        $position = $this->nullableString($this->cellValue($row, $mappedColumns, 'position'));
        $businessAddress = $this->nullableString($this->cellValue($row, $mappedColumns, 'business_address'));
        $officePhone = $this->nullableString($this->cellValue($row, $mappedColumns, 'office_phone'));

        if ($organisation === null && $position === null && $businessAddress === null && $officePhone === null) {
            return [];
        }

        return [[
            'organisation_name' => $organisation,
            'position' => $position,
            'business_address' => $businessAddress,
            'office_phone' => $officePhone,
            'is_current' => true,
            'visibility' => VisibilityLevel::ClubMembers->value,
        ]];
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     * @return list<array<string, mixed>>
     */
    private function mapEmergencyContacts(array $row, array $mappedColumns): array
    {
        $name = $this->nullableString($this->cellValue($row, $mappedColumns, 'ice_name'));
        $address = $this->nullableString($this->cellValue($row, $mappedColumns, 'ice_address'));
        $phone = $this->nullableString($this->cellValue($row, $mappedColumns, 'ice_phone'));

        if ($name === null && $address === null && $phone === null) {
            return [];
        }

        return [[
            'name' => $name ?? 'Emergency contact',
            'address' => $address,
            'phone' => $phone,
            'is_primary' => true,
            'visibility' => VisibilityLevel::Private->value,
        ]];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapPrivacy(mixed $value): array
    {
        if (! is_string($value) || trim($value) === '') {
            return [];
        }

        $privacy = [];
        $pairs = preg_split('/[,;|]+/', $value) ?: [];

        foreach ($pairs as $pair) {
            if (! str_contains($pair, '=')) {
                continue;
            }

            [$key, $flag] = array_map('trim', explode('=', $pair, 2));
            $privacy[$key] = filter_var($flag, FILTER_VALIDATE_BOOL);
        }

        return $privacy;
    }

    private function resolveClubId(?string $clubValue, User $user): ?int
    {
        if ($clubValue !== null && trim($clubValue) !== '') {
            $raw = trim($clubValue);
            $normalized = strtolower($raw);
            $codeFromParens = null;

            if (preg_match('/\(([^)]+)\)/', $raw, $matches) === 1) {
                $codeFromParens = strtolower(trim($matches[1]));
            }

            $nameWithoutParens = strtolower(trim(preg_replace('/\s*\([^)]*\)\s*/', '', $raw) ?? $raw));

            $club = Club::query()
                ->where(function ($query) use ($normalized, $codeFromParens, $nameWithoutParens): void {
                    $query
                        ->whereRaw('LOWER(name) = ?', [$normalized])
                        ->orWhereRaw('LOWER(code) = ?', [$normalized])
                        ->orWhereRaw('LOWER(name) = ?', [$nameWithoutParens]);

                    if ($codeFromParens !== null) {
                        $query->orWhereRaw('LOWER(code) = ?', [$codeFromParens]);
                    }
                })
                ->first();

            if ($club !== null) {
                return $club->id;
            }
        }

        return $user->club_id;
    }

    private function resolveClassificationId(?string $classificationValue): ?int
    {
        if ($classificationValue === null || trim($classificationValue) === '') {
            return null;
        }

        $name = trim($classificationValue);
        $normalized = strtolower($name);

        $classification = Classification::query()
            ->where(function ($query) use ($normalized): void {
                $query
                    ->whereRaw('LOWER(name) = ?', [$normalized])
                    ->orWhereRaw('LOWER(code) = ?', [$normalized]);
            })
            ->first();

        if ($classification !== null) {
            return $classification->id;
        }

        // Long directory classifications are stored as-is for analytics.
        $classification = Classification::query()->firstOrCreate(
            ['name' => $name],
            [
                'code' => null,
                'status' => \App\Enums\RecordStatus::Active,
            ],
        );

        return $classification->id;
    }

    private function resolveMemberType(?string $value): MemberType
    {
        if ($value === null || trim($value) === '') {
            return MemberType::Active;
        }

        return MemberType::tryFrom(strtolower(trim($value))) ?? MemberType::Active;
    }

    private function parseDateValue(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_numeric($value)) {
            try {
                return ExcelDate::excelToDateTimeObject((float) $value)->format('Y-m-d');
            } catch (Throwable) {
                return null;
            }
        }

        try {
            return Carbon::parse((string) $value)->toDateString();
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * @param  array<string, mixed>  $row
     * @param  array<string, string|null>  $mappedColumns
     */
    private function cellValue(array $row, array $mappedColumns, string $field): mixed
    {
        $heading = $mappedColumns[$field] ?? null;

        if ($heading === null) {
            return null;
        }

        $value = $row[$heading] ?? null;

        if (is_string($value)) {
            $value = trim($value);

            return $value === '' ? null : $value;
        }

        return $value;
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function rowIsEmpty(array $row): bool
    {
        foreach ($row as $value) {
            if ($value !== null && trim((string) $value) !== '') {
                return false;
            }
        }

        return true;
    }

    private function normalizeHeading(string $heading): string
    {
        $normalized = strtolower(trim($heading));
        $normalized = str_replace(['_', '-'], ' ', $normalized);

        return preg_replace('/\s+/', ' ', $normalized) ?? $normalized;
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $string = trim((string) $value);

        return $string === '' ? null : $string;
    }
}

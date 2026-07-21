import { type SelectOption } from '@/types';

export function createClientKey(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }

    return `key-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function stripClientKeys<T extends { _key?: string }>(rows: T[]): Omit<T, '_key'>[] {
    return rows.map(({ _key: _, ...row }) => row);
}

export const VISIBILITY_OPTIONS: SelectOption[] = [
    { value: 'public', label: 'Public' },
    { value: 'club_members', label: 'Club members' },
    { value: 'club_officers', label: 'Club officers' },
    { value: 'district_officers', label: 'District officers' },
    { value: 'private', label: 'Private' },
];

export const MONTH_OPTIONS: SelectOption[] = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
];

export const DAY_OPTIONS: SelectOption[] = Array.from({ length: 31 }, (_, index) => {
    const day = String(index + 1);

    return { value: day, label: day };
});

export interface ContactFormRow {
    _key: string;
    id?: number;
    contact_type: string;
    contact_value: string;
    label?: string;
    is_primary: boolean;
    visibility: string;
}

export interface AddressFormRow {
    _key: string;
    id?: number;
    address_type: string;
    address_line_1: string;
    address_line_2?: string;
    suburb?: string;
    city?: string;
    province?: string;
    country?: string;
    postal_code?: string;
    is_primary: boolean;
    visibility: string;
}

export interface EmploymentFormRow {
    _key: string;
    id?: number;
    organisation_id?: number | null;
    organisation_name?: string;
    position?: string;
    department?: string;
    business_address?: string;
    office_phone?: string;
    website?: string;
    started_at?: string;
    ended_at?: string;
    is_current: boolean;
    visibility: string;
}

export interface EmergencyContactFormRow {
    _key: string;
    id?: number;
    name: string;
    relationship?: string;
    phone?: string;
    alternative_phone?: string;
    email?: string;
    address?: string;
    is_primary: boolean;
    visibility: string;
}

export interface PrivacyFormData {
    show_email: boolean;
    show_cell_phone: boolean;
    show_home_phone: boolean;
    show_office_phone: boolean;
    show_home_address: boolean;
    show_business_details: boolean;
    show_birthday: boolean;
    show_anniversary: boolean;
    show_classification: boolean;
    show_occupation: boolean;
    show_profile_photo: boolean;
    show_emergency_contacts: boolean;
    directory_visibility: string;
}

export const DEFAULT_PRIVACY: PrivacyFormData = {
    show_email: false,
    show_cell_phone: false,
    show_home_phone: false,
    show_office_phone: false,
    show_home_address: false,
    show_business_details: true,
    show_birthday: false,
    show_anniversary: false,
    show_classification: true,
    show_occupation: true,
    show_profile_photo: true,
    show_emergency_contacts: false,
    directory_visibility: 'club_members',
};

export type FormErrors = Record<string, string>;

export function nestedError(errors: FormErrors, prefix: string, index: number, field: string): string | undefined {
    return errors[`${prefix}.${index}.${field}`];
}

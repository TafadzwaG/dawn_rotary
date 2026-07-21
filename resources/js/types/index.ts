import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User | null;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    permission?: string;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    phone?: string | null;
    status?: string | null;
    club_id?: number | null;
    district_id?: number | null;
    member_id?: number | null;
    must_change_password?: boolean;
    email_verified_at: string | null;
    created_at?: string;
    updated_at?: string;
    roles?: string[];
    permissions?: string[];
    [key: string]: unknown;
}

export interface SelectOption {
    value: string;
    label: string;
}

export interface ClubOption {
    id: number;
    name: string;
    district_id: number | null;
}

export interface DistrictOption {
    id: number;
    name: string;
    code: string | null;
}

export interface PermissionOption {
    name: string;
    label: string;
}

export type PermissionGroups = Record<string, PermissionOption[]>;

export interface UserListItem {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    status_label: string;
    club_id: number | null;
    district_id: number | null;
    must_change_password: boolean;
    roles: string[];
    club: { id: number; name: string } | null;
    district: { id: number; name: string } | null;
}

export interface UserDetail extends UserListItem {
    last_login_at?: string | null;
    last_login_ip?: string | null;
    email_verified_at?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface RoleListItem {
    id: number;
    name: string;
    permissions_count: number;
    is_protected: boolean;
}

export interface RoleDetail {
    id: number;
    name: string;
    permissions: string[];
    is_protected: boolean;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

/** Laravel LengthAwarePaginator JSON shape (Inertia). */
export interface Paginated<T> {
    data: T[];
    current_page: number;
    first_page_url: string | null;
    from: number | null;
    last_page: number;
    last_page_url: string | null;
    links: PaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export interface DistrictRef {
    id: number;
    name: string;
    code: string | null;
}

export interface DistrictListItem {
    id: number;
    name: string;
    code: string;
    status: string;
    status_label: string;
    clubs_count: number | null;
}

export interface DistrictDetail extends DistrictListItem {
    description: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface DistrictClubPreview {
    id: number;
    name: string;
    code: string;
    status: string;
    status_label: string;
    members_count: number;
}

export interface ClubListItem {
    id: number;
    name: string;
    code: string;
    district_id: number;
    status: string;
    status_label: string;
    members_count: number | null;
    district: DistrictRef | null;
}

export interface ClubDetail extends ClubListItem {
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface ClubMemberPreview {
    id: number;
    full_name: string;
    status: string;
    status_label: string;
    classification: { id: number; name: string } | null;
}

export interface ClassificationListItem {
    id: number;
    name: string;
    code: string;
    status: string;
    status_label: string;
    members_count: number | null;
}

export interface ClassificationDetail extends ClassificationListItem {
    description: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface ClassificationMemberPreview {
    id: number;
    full_name: string;
    status: string;
    status_label: string;
    club: { id: number; name: string } | null;
}

export interface ClassificationOption {
    id: number;
    name: string;
    code: string | null;
}

export interface OrganisationListItem {
    id: number;
    name: string;
    status: string;
    status_label: string;
    employments_count: number | null;
}

export interface OrganisationDetail extends OrganisationListItem {
    website: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface MemberClubRef {
    id: number;
    name: string;
    code?: string | null;
    district?: DistrictRef | null;
}

export interface MemberClassificationRef {
    id: number;
    name: string;
    code?: string | null;
}

export interface MemberContactItem {
    id: number;
    contact_type: string;
    contact_type_label?: string;
    contact_value: string;
    label: string | null;
    is_primary: boolean;
    is_verified?: boolean;
    visibility?: string;
    visibility_label?: string;
}

export interface MemberAddressItem {
    id: number;
    address_type: string;
    address_type_label?: string;
    address_line_1: string;
    address_line_2: string | null;
    suburb: string | null;
    city: string | null;
    province: string | null;
    country: string | null;
    postal_code: string | null;
    is_primary: boolean;
    visibility?: string;
    visibility_label?: string;
}

export interface MemberEmploymentItem {
    id: number;
    organisation_id: number | null;
    organisation_name: string | null;
    position: string | null;
    department: string | null;
    business_address: string | null;
    office_phone: string | null;
    website: string | null;
    started_at: string | null;
    ended_at: string | null;
    is_current: boolean;
    visibility?: string;
    visibility_label?: string;
}

export interface MemberEmergencyContactItem {
    id: number;
    name: string;
    relationship: string | null;
    phone: string | null;
    alternative_phone: string | null;
    email: string | null;
    address: string | null;
    is_primary: boolean;
    visibility?: string;
    visibility_label?: string;
}

export interface MemberPrivacySetting {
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
    directory_visibility?: string;
    directory_visibility_label?: string;
}

export interface MemberListItem {
    id: number;
    first_name: string;
    last_name: string;
    full_name: string;
    club: MemberClubRef | null;
    status: string | null;
    status_label: string | null;
    official_member_id?: string | null;
    profile_photo_path?: string | null;
    profile_photo_url?: string | null;
    classification?: MemberClassificationRef | null;
    occupation?: string | null;
    contacts?: MemberContactItem[];
    is_directory_restricted?: boolean;
}

export interface MemberDetail extends MemberListItem {
    middle_name?: string | null;
    preferred_name?: string | null;
    family_listing?: string | null;
    member_type?: string | null;
    member_type_label?: string | null;
    member_since?: string | null;
    birthday_month?: number | null;
    birthday_day?: number | null;
    anniversary_month?: number | null;
    anniversary_day?: number | null;
    notes?: string | null;
    archived_at?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
    addresses?: MemberAddressItem[];
    employments?: MemberEmploymentItem[];
    emergency_contacts?: MemberEmergencyContactItem[];
    privacy_setting?: MemberPrivacySetting | null;
}

export interface MemberFormData {
    id: number;
    club_id: number | null;
    classification_id: number | null;
    official_member_id: string | null;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    preferred_name: string | null;
    family_listing: string | null;
    profile_photo_path: string | null;
    member_type: string | null;
    status: string | null;
    member_since: string | null;
    birthday_month: number | null;
    birthday_day: number | null;
    anniversary_month: number | null;
    anniversary_day: number | null;
    occupation: string | null;
    notes: string | null;
    club: { id: number; name: string } | null;
    classification: { id: number; name: string } | null;
    contacts: MemberContactItem[];
    addresses: MemberAddressItem[];
    employments: MemberEmploymentItem[];
    emergency_contacts: MemberEmergencyContactItem[];
}

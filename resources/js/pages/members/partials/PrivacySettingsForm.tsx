import InputError from '@/components/input-error';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type FormErrors, type PrivacyFormData } from '@/pages/members/partials/types';
import { type SelectOption } from '@/types';
import {
    Briefcase,
    Cake,
    Eye,
    HeartHandshake,
    Home,
    Image,
    Mail,
    Phone,
    PhoneCall,
    ShieldAlert,
    Smartphone,
    Tags,
    type LucideIcon,
} from 'lucide-react';

interface PrivacySettingsFormProps {
    privacy: PrivacyFormData;
    visibilityLevels?: SelectOption[];
    errors: FormErrors;
    onChange: (privacy: PrivacyFormData) => void;
    prefix?: string;
    compact?: boolean;
}

interface PrivacyFlag {
    key: keyof PrivacyFormData;
    label: string;
    description: string;
    icon: LucideIcon;
}

interface PrivacyGroup {
    title: string;
    description: string;
    icon: LucideIcon;
    flags: PrivacyFlag[];
}

const PRIVACY_GROUPS: PrivacyGroup[] = [
    {
        title: 'Contact details',
        description: 'How members can reach this person from the directory.',
        icon: Phone,
        flags: [
            {
                key: 'show_email',
                label: 'Email address',
                description: 'Show email on directory and profile views.',
                icon: Mail,
            },
            {
                key: 'show_cell_phone',
                label: 'Cell phone',
                description: 'Show mobile number to authorised viewers.',
                icon: Smartphone,
            },
            {
                key: 'show_home_phone',
                label: 'Home phone',
                description: 'Show home telephone number.',
                icon: Phone,
            },
            {
                key: 'show_office_phone',
                label: 'Office phone',
                description: 'Show business telephone number.',
                icon: PhoneCall,
            },
        ],
    },
    {
        title: 'Personal details',
        description: 'Profile identity fields shared in the directory.',
        icon: Eye,
        flags: [
            {
                key: 'show_profile_photo',
                label: 'Profile photo',
                description: 'Display the member photograph.',
                icon: Image,
            },
            {
                key: 'show_classification',
                label: 'Classification',
                description: 'Show vocational classification.',
                icon: Tags,
            },
            {
                key: 'show_occupation',
                label: 'Occupation',
                description: 'Show occupation or profession.',
                icon: Briefcase,
            },
            {
                key: 'show_birthday',
                label: 'Birthday',
                description: 'Show month and day of birth.',
                icon: Cake,
            },
            {
                key: 'show_anniversary',
                label: 'Anniversary',
                description: 'Show wedding or membership anniversary.',
                icon: HeartHandshake,
            },
        ],
    },
    {
        title: 'Location & business',
        description: 'Address and workplace information.',
        icon: Home,
        flags: [
            {
                key: 'show_home_address',
                label: 'Home address',
                description: 'Show residential address details.',
                icon: Home,
            },
            {
                key: 'show_business_details',
                label: 'Business details',
                description: 'Show employment and organisation info.',
                icon: Briefcase,
            },
        ],
    },
    {
        title: 'Sensitive access',
        description: 'Restricted fields for officers and authorised users.',
        icon: ShieldAlert,
        flags: [
            {
                key: 'show_emergency_contacts',
                label: 'Emergency contacts',
                description: 'Allow club officers to view ICE contacts.',
                icon: ShieldAlert,
            },
        ],
    },
];

const BOOLEAN_KEYS: Array<keyof PrivacyFormData> = [
    'show_email',
    'show_cell_phone',
    'show_home_phone',
    'show_office_phone',
    'show_home_address',
    'show_business_details',
    'show_birthday',
    'show_anniversary',
    'show_classification',
    'show_occupation',
    'show_profile_photo',
    'show_emergency_contacts',
];

export default function PrivacySettingsForm({
    privacy,
    visibilityLevels = [],
    errors,
    onChange,
    prefix = 'privacy',
    compact = false,
}: PrivacySettingsFormProps) {
    const toggleFlag = (key: keyof PrivacyFormData, checked: boolean) => {
        onChange({ ...privacy, [key]: checked });
    };

    const enabledCount = BOOLEAN_KEYS.filter((key) => Boolean(privacy[key])).length;

    return (
        <section className="space-y-6">
            {!compact && (
                <div className="flex flex-col gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/35 dark:bg-white/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                            <Eye className="size-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-dawn-navy dark:text-dawn-foam">Directory visibility summary</p>
                            <p className="mt-0.5 text-sm text-dawn-ink/60">
                                {enabledCount} of {BOOLEAN_KEYS.length} optional fields are currently shared.
                            </p>
                        </div>
                    </div>
                    <div className="rounded-sm bg-dawn-blue px-3 py-1.5 text-sm font-semibold text-white">
                        {enabledCount}/{BOOLEAN_KEYS.length} visible
                    </div>
                </div>
            )}

            <div className="space-y-5">
                {PRIVACY_GROUPS.map((group) => {
                    const GroupIcon = group.icon;

                    return (
                        <div key={group.title} className="border border-dawn-navy/10 dark:border-white/10 bg-white/60">
                            <div className="flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <GroupIcon className="size-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-dawn-navy dark:text-dawn-foam">{group.title}</h3>
                                    <p className="text-xs text-dawn-ink/55">{group.description}</p>
                                </div>
                            </div>

                            <div className={`grid gap-2 p-3 ${compact ? 'sm:grid-cols-1' : 'sm:grid-cols-2'}`}>
                                {group.flags.map(({ key, label, description, icon: FlagIcon }) => (
                                    <label
                                        key={key}
                                        htmlFor={`${prefix}-${key}`}
                                        className="flex cursor-pointer items-start gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/20 px-3 py-3 transition hover:border-dawn-blue/30 hover:bg-dawn-mist/50"
                                    >
                                        <Checkbox
                                            id={`${prefix}-${key}`}
                                            checked={Boolean(privacy[key])}
                                            onCheckedChange={(checked) => toggleFlag(key, checked === true)}
                                            className="mt-0.5 border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                        />
                                        <div className="flex min-w-0 flex-1 items-start gap-2.5">
                                            <FlagIcon className="mt-0.5 size-4 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                                            <div className="min-w-0">
                                                <span className="block text-sm font-medium text-dawn-navy dark:text-dawn-foam">{label}</span>
                                                {!compact && (
                                                    <span className="mt-0.5 block text-xs text-dawn-ink/55">
                                                        {description}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {visibilityLevels.length > 0 && (
                <div className="border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 p-4">
                    <div className="mb-3 flex items-start gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                            <Eye className="size-4" />
                        </div>
                        <div>
                            <Label htmlFor={`${prefix}-directory_visibility`} className="text-sm font-semibold text-dawn-navy dark:text-dawn-foam">
                                Who can see this profile in the directory
                            </Label>
                            <p className="mt-0.5 text-xs text-dawn-ink/55">
                                Overall audience for the member listing, before individual field rules apply.
                            </p>
                        </div>
                    </div>
                    <Select
                        value={privacy.directory_visibility}
                        onValueChange={(value) => onChange({ ...privacy, directory_visibility: value })}
                    >
                        <SelectTrigger id={`${prefix}-directory_visibility`} className="max-w-md border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {visibilityLevels.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors[`${prefix}.directory_visibility`] ?? errors.directory_visibility} />
                </div>
            )}
        </section>
    );
}

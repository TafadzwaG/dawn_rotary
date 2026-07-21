import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type ClubOption, type SelectOption } from '@/types';
import { type FormErrors } from '@/pages/members/partials/types';

interface ClassificationOption {
    id: number;
    name: string;
    code: string | null;
}

interface MembershipDetailsData {
    club_id: number | null;
    classification_id: number | null;
    official_member_id: string;
    member_type: string;
    status: string;
    member_since: string;
}

interface MembershipDetailsFormProps {
    data: MembershipDetailsData;
    errors: FormErrors;
    clubs: ClubOption[];
    classifications: ClassificationOption[];
    memberTypes: SelectOption[];
    statuses: SelectOption[];
    setData: <K extends keyof MembershipDetailsData>(key: K, value: MembershipDetailsData[K]) => void;
}

export default function MembershipDetailsForm({
    data,
    errors,
    clubs,
    classifications,
    memberTypes,
    statuses,
    setData,
}: MembershipDetailsFormProps) {
    return (
        <section className="space-y-4">
            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Membership</h2>
                <p className="text-sm text-dawn-ink/55">Club, classification, and membership status</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="club_id" className="text-dawn-ink/70">
                        Club
                    </Label>
                    <Select
                        value={data.club_id ? String(data.club_id) : 'none'}
                        onValueChange={(value) => setData('club_id', value === 'none' ? null : Number(value))}
                    >
                        <SelectTrigger id="club_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue placeholder="Select club" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Select club</SelectItem>
                            {clubs.map((club) => (
                                <SelectItem key={club.id} value={String(club.id)}>
                                    {club.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.club_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="classification_id" className="text-dawn-ink/70">
                        Classification
                    </Label>
                    <Select
                        value={data.classification_id ? String(data.classification_id) : 'none'}
                        onValueChange={(value) =>
                            setData('classification_id', value === 'none' ? null : Number(value))
                        }
                    >
                        <SelectTrigger id="classification_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue placeholder="Select classification" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {classifications.map((classification) => (
                                <SelectItem key={classification.id} value={String(classification.id)}>
                                    {classification.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.classification_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="official_member_id" className="text-dawn-ink/70">
                        Official member ID
                    </Label>
                    <Input
                        id="official_member_id"
                        value={data.official_member_id}
                        onChange={(e) => setData('official_member_id', e.target.value)}
                        required
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.official_member_id} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="member_since" className="text-dawn-ink/70">
                        Member since
                    </Label>
                    <Input
                        id="member_since"
                        type="date"
                        value={data.member_since}
                        onChange={(e) => setData('member_since', e.target.value)}
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.member_since} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="member_type" className="text-dawn-ink/70">
                        Member type
                    </Label>
                    <Select value={data.member_type} onValueChange={(value) => setData('member_type', value)}>
                        <SelectTrigger id="member_type" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {memberTypes.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.member_type} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="status" className="text-dawn-ink/70">
                        Status
                    </Label>
                    <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                        <SelectTrigger id="status" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {statuses.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.status} />
                </div>
            </div>
        </section>
    );
}

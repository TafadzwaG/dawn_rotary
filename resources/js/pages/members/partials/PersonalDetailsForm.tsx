import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DAY_OPTIONS, MONTH_OPTIONS, type FormErrors } from '@/pages/members/partials/types';

interface PersonalDetailsData {
    first_name: string;
    middle_name: string;
    last_name: string;
    preferred_name: string;
    family_listing: string;
    birthday_month: number | null;
    birthday_day: number | null;
    anniversary_month: number | null;
    anniversary_day: number | null;
    occupation: string;
    notes: string;
}

interface PersonalDetailsFormProps {
    data: PersonalDetailsData;
    errors: FormErrors;
    setData: <K extends keyof PersonalDetailsData>(key: K, value: PersonalDetailsData[K]) => void;
}

export default function PersonalDetailsForm({ data, errors, setData }: PersonalDetailsFormProps) {
    return (
        <section className="space-y-4">
            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Personal details</h2>
                <p className="text-sm text-dawn-ink/55">Name, dates, and profile notes</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="first_name" className="text-dawn-ink/70">
                        First name
                    </Label>
                    <Input
                        id="first_name"
                        value={data.first_name}
                        onChange={(e) => setData('first_name', e.target.value)}
                        required
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.first_name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="middle_name" className="text-dawn-ink/70">
                        Middle name
                    </Label>
                    <Input
                        id="middle_name"
                        value={data.middle_name}
                        onChange={(e) => setData('middle_name', e.target.value)}
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.middle_name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="last_name" className="text-dawn-ink/70">
                        Last name
                    </Label>
                    <Input
                        id="last_name"
                        value={data.last_name}
                        onChange={(e) => setData('last_name', e.target.value)}
                        required
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.last_name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="preferred_name" className="text-dawn-ink/70">
                        Preferred name
                    </Label>
                    <Input
                        id="preferred_name"
                        value={data.preferred_name}
                        onChange={(e) => setData('preferred_name', e.target.value)}
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.preferred_name} />
                </div>

                <div className="grid gap-2 md:col-span-2">
                    <Label htmlFor="family_listing" className="text-dawn-ink/70">
                        Family listing
                    </Label>
                    <Input
                        id="family_listing"
                        value={data.family_listing}
                        onChange={(e) => setData('family_listing', e.target.value)}
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.family_listing} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="birthday_month" className="text-dawn-ink/70">
                        Birthday month
                    </Label>
                    <Select
                        value={data.birthday_month ? String(data.birthday_month) : 'none'}
                        onValueChange={(value) =>
                            setData('birthday_month', value === 'none' ? null : Number(value))
                        }
                    >
                        <SelectTrigger id="birthday_month" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {MONTH_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.birthday_month} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="birthday_day" className="text-dawn-ink/70">
                        Birthday day
                    </Label>
                    <Select
                        value={data.birthday_day ? String(data.birthday_day) : 'none'}
                        onValueChange={(value) => setData('birthday_day', value === 'none' ? null : Number(value))}
                    >
                        <SelectTrigger id="birthday_day" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue placeholder="Select day" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {DAY_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.birthday_day} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="anniversary_month" className="text-dawn-ink/70">
                        Anniversary month
                    </Label>
                    <Select
                        value={data.anniversary_month ? String(data.anniversary_month) : 'none'}
                        onValueChange={(value) =>
                            setData('anniversary_month', value === 'none' ? null : Number(value))
                        }
                    >
                        <SelectTrigger id="anniversary_month" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {MONTH_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.anniversary_month} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="anniversary_day" className="text-dawn-ink/70">
                        Anniversary day
                    </Label>
                    <Select
                        value={data.anniversary_day ? String(data.anniversary_day) : 'none'}
                        onValueChange={(value) =>
                            setData('anniversary_day', value === 'none' ? null : Number(value))
                        }
                    >
                        <SelectTrigger id="anniversary_day" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                            <SelectValue placeholder="Select day" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            {DAY_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <InputError message={errors.anniversary_day} />
                </div>

                <div className="grid gap-2 md:col-span-2">
                    <Label htmlFor="occupation" className="text-dawn-ink/70">
                        Occupation
                    </Label>
                    <Input
                        id="occupation"
                        value={data.occupation}
                        onChange={(e) => setData('occupation', e.target.value)}
                        className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                    />
                    <InputError message={errors.occupation} />
                </div>

                <div className="grid gap-2 md:col-span-2">
                    <Label htmlFor="notes" className="text-dawn-ink/70">
                        Notes
                    </Label>
                    <textarea
                        id="notes"
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        rows={4}
                        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 w-full rounded-md border border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                    />
                    <InputError message={errors.notes} />
                </div>
            </div>
        </section>
    );
}

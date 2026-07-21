import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    VISIBILITY_OPTIONS,
    createClientKey,
    nestedError,
    type EmploymentFormRow,
    type FormErrors,
} from '@/pages/members/partials/types';
import { Plus, Trash2 } from 'lucide-react';

interface EmploymentFormProps {
    employments: EmploymentFormRow[];
    errors: FormErrors;
    onChange: (employments: EmploymentFormRow[]) => void;
}

export default function EmploymentForm({ employments, errors, onChange }: EmploymentFormProps) {
    const updateRow = (index: number, patch: Partial<EmploymentFormRow>) => {
        onChange(employments.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
    };

    const addRow = () => {
        onChange([
            ...employments,
            {
                _key: createClientKey(),
                organisation_name: '',
                position: '',
                department: '',
                business_address: '',
                office_phone: '',
                website: '',
                started_at: '',
                ended_at: '',
                is_current: employments.length === 0,
                visibility: 'club_members',
            },
        ]);
    };

    const removeRow = (index: number) => {
        onChange(employments.filter((_, rowIndex) => rowIndex !== index));
    };

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                <div>
                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Employment</h2>
                    <p className="text-sm text-dawn-ink/55">Organisation and business details</p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addRow}
                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                >
                    <Plus className="size-4" />
                    Add employment
                </Button>
            </div>

            {employments.length === 0 ? (
                <p className="text-sm text-dawn-ink/55">No employment records added yet.</p>
            ) : (
                <div className="space-y-4">
                    {employments.map((employment, index) => (
                        <div
                            key={employment._key}
                            className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 p-4 md:grid-cols-2"
                        >
                            <div className="grid gap-2 md:col-span-2">
                                <Label className="text-dawn-ink/70">Organisation</Label>
                                <Input
                                    value={employment.organisation_name ?? ''}
                                    onChange={(e) => updateRow(index, { organisation_name: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'organisation_name')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Position</Label>
                                <Input
                                    value={employment.position ?? ''}
                                    onChange={(e) => updateRow(index, { position: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'position')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Department</Label>
                                <Input
                                    value={employment.department ?? ''}
                                    onChange={(e) => updateRow(index, { department: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'department')} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label className="text-dawn-ink/70">Business address</Label>
                                <Input
                                    value={employment.business_address ?? ''}
                                    onChange={(e) => updateRow(index, { business_address: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'business_address')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Office phone</Label>
                                <Input
                                    value={employment.office_phone ?? ''}
                                    onChange={(e) => updateRow(index, { office_phone: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'office_phone')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Website</Label>
                                <Input
                                    value={employment.website ?? ''}
                                    onChange={(e) => updateRow(index, { website: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'website')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Started</Label>
                                <Input
                                    type="date"
                                    value={employment.started_at ?? ''}
                                    onChange={(e) => updateRow(index, { started_at: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'started_at')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Ended</Label>
                                <Input
                                    type="date"
                                    value={employment.ended_at ?? ''}
                                    onChange={(e) => updateRow(index, { ended_at: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'employments', index, 'ended_at')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Visibility</Label>
                                <Select
                                    value={employment.visibility}
                                    onValueChange={(value) => updateRow(index, { visibility: value })}
                                >
                                    <SelectTrigger className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {VISIBILITY_OPTIONS.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={nestedError(errors, 'employments', index, 'visibility')} />
                            </div>

                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id={`employment-current-${employment._key}`}
                                    checked={employment.is_current}
                                    onCheckedChange={(checked) => updateRow(index, { is_current: checked === true })}
                                    className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                />
                                <Label
                                    htmlFor={`employment-current-${employment._key}`}
                                    className="font-normal text-dawn-ink/80"
                                >
                                    Current employment
                                </Label>
                            </div>

                            <div className="md:col-span-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeRow(index)}
                                    className="rounded-sm border-rose-200 text-rose-700 hover:bg-rose-50"
                                >
                                    <Trash2 className="size-4" />
                                    Remove
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <InputError message={errors.employments} />
        </section>
    );
}

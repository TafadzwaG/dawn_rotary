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
    type EmergencyContactFormRow,
    type FormErrors,
} from '@/pages/members/partials/types';
import { Plus, Trash2 } from 'lucide-react';

interface EmergencyContactsFormProps {
    emergencyContacts: EmergencyContactFormRow[];
    errors: FormErrors;
    onChange: (emergencyContacts: EmergencyContactFormRow[]) => void;
}

export default function EmergencyContactsForm({
    emergencyContacts,
    errors,
    onChange,
}: EmergencyContactsFormProps) {
    const updateRow = (index: number, patch: Partial<EmergencyContactFormRow>) => {
        onChange(emergencyContacts.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
    };

    const addRow = () => {
        onChange([
            ...emergencyContacts,
            {
                _key: createClientKey(),
                name: '',
                relationship: '',
                phone: '',
                alternative_phone: '',
                email: '',
                address: '',
                is_primary: emergencyContacts.length === 0,
                visibility: 'private',
            },
        ]);
    };

    const removeRow = (index: number) => {
        onChange(emergencyContacts.filter((_, rowIndex) => rowIndex !== index));
    };

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                <div>
                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Emergency contacts</h2>
                    <p className="text-sm text-dawn-ink/55">People to contact in an emergency</p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addRow}
                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                >
                    <Plus className="size-4" />
                    Add contact
                </Button>
            </div>

            {emergencyContacts.length === 0 ? (
                <p className="text-sm text-dawn-ink/55">No emergency contacts added yet.</p>
            ) : (
                <div className="space-y-4">
                    {emergencyContacts.map((contact, index) => (
                        <div
                            key={contact._key}
                            className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 p-4 md:grid-cols-2"
                        >
                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Name</Label>
                                <Input
                                    value={contact.name}
                                    onChange={(e) => updateRow(index, { name: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'emergency_contacts', index, 'name')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Relationship</Label>
                                <Input
                                    value={contact.relationship ?? ''}
                                    onChange={(e) => updateRow(index, { relationship: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'emergency_contacts', index, 'relationship')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Phone</Label>
                                <Input
                                    value={contact.phone ?? ''}
                                    onChange={(e) => updateRow(index, { phone: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'emergency_contacts', index, 'phone')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Alternative phone</Label>
                                <Input
                                    value={contact.alternative_phone ?? ''}
                                    onChange={(e) => updateRow(index, { alternative_phone: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError
                                    message={nestedError(errors, 'emergency_contacts', index, 'alternative_phone')}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Email</Label>
                                <Input
                                    type="email"
                                    value={contact.email ?? ''}
                                    onChange={(e) => updateRow(index, { email: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'emergency_contacts', index, 'email')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Visibility</Label>
                                <Select
                                    value={contact.visibility}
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
                                <InputError message={nestedError(errors, 'emergency_contacts', index, 'visibility')} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label className="text-dawn-ink/70">Address</Label>
                                <Input
                                    value={contact.address ?? ''}
                                    onChange={(e) => updateRow(index, { address: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'emergency_contacts', index, 'address')} />
                            </div>

                            <div className="flex items-center gap-3 md:col-span-2">
                                <Checkbox
                                    id={`emergency-primary-${contact._key}`}
                                    checked={contact.is_primary}
                                    onCheckedChange={(checked) => updateRow(index, { is_primary: checked === true })}
                                    className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                />
                                <Label
                                    htmlFor={`emergency-primary-${contact._key}`}
                                    className="font-normal text-dawn-ink/80"
                                >
                                    Primary emergency contact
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

            <InputError message={errors.emergency_contacts} />
        </section>
    );
}

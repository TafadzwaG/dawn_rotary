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
    type ContactFormRow,
    type FormErrors,
} from '@/pages/members/partials/types';
import { type SelectOption } from '@/types';
import { Plus, Trash2 } from 'lucide-react';

interface ContactDetailsFormProps {
    contacts: ContactFormRow[];
    contactTypes: SelectOption[];
    errors: FormErrors;
    onChange: (contacts: ContactFormRow[]) => void;
}

export default function ContactDetailsForm({ contacts, contactTypes, errors, onChange }: ContactDetailsFormProps) {
    const updateRow = (index: number, patch: Partial<ContactFormRow>) => {
        onChange(contacts.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
    };

    const addRow = () => {
        onChange([
            ...contacts,
            {
                _key: createClientKey(),
                contact_type: contactTypes[0]?.value ?? 'email',
                contact_value: '',
                label: '',
                is_primary: contacts.length === 0,
                visibility: 'club_members',
            },
        ]);
    };

    const removeRow = (index: number) => {
        onChange(contacts.filter((_, rowIndex) => rowIndex !== index));
    };

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                <div>
                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Contacts</h2>
                    <p className="text-sm text-dawn-ink/55">Phone numbers, email, and other contact methods</p>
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

            {contacts.length === 0 ? (
                <p className="text-sm text-dawn-ink/55">No contacts added yet.</p>
            ) : (
                <div className="space-y-4">
                    {contacts.map((contact, index) => (
                        <div
                            key={contact._key}
                            className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 p-4 md:grid-cols-2"
                        >
                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Type</Label>
                                <Select
                                    value={contact.contact_type}
                                    onValueChange={(value) => updateRow(index, { contact_type: value })}
                                >
                                    <SelectTrigger className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {contactTypes.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={nestedError(errors, 'contacts', index, 'contact_type')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Value</Label>
                                <Input
                                    value={contact.contact_value}
                                    onChange={(e) => updateRow(index, { contact_value: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'contacts', index, 'contact_value')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Label</Label>
                                <Input
                                    value={contact.label ?? ''}
                                    onChange={(e) => updateRow(index, { label: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'contacts', index, 'label')} />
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
                                <InputError message={nestedError(errors, 'contacts', index, 'visibility')} />
                            </div>

                            <div className="flex items-center gap-3 md:col-span-2">
                                <Checkbox
                                    id={`contact-primary-${contact._key}`}
                                    checked={contact.is_primary}
                                    onCheckedChange={(checked) => updateRow(index, { is_primary: checked === true })}
                                    className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                />
                                <Label htmlFor={`contact-primary-${contact._key}`} className="font-normal text-dawn-ink/80">
                                    Primary contact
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

            <InputError message={errors.contacts} />
        </section>
    );
}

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
    type AddressFormRow,
    type FormErrors,
} from '@/pages/members/partials/types';
import { type SelectOption } from '@/types';
import { Plus, Trash2 } from 'lucide-react';

interface AddressFormProps {
    addresses: AddressFormRow[];
    addressTypes: SelectOption[];
    errors: FormErrors;
    onChange: (addresses: AddressFormRow[]) => void;
}

export default function AddressForm({ addresses, addressTypes, errors, onChange }: AddressFormProps) {
    const updateRow = (index: number, patch: Partial<AddressFormRow>) => {
        onChange(addresses.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
    };

    const addRow = () => {
        onChange([
            ...addresses,
            {
                _key: createClientKey(),
                address_type: addressTypes[0]?.value ?? 'home',
                address_line_1: '',
                address_line_2: '',
                suburb: '',
                city: '',
                province: '',
                country: '',
                postal_code: '',
                is_primary: addresses.length === 0,
                visibility: 'club_members',
            },
        ]);
    };

    const removeRow = (index: number) => {
        onChange(addresses.filter((_, rowIndex) => rowIndex !== index));
    };

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                <div>
                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Addresses</h2>
                    <p className="text-sm text-dawn-ink/55">Home, business, and postal addresses</p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addRow}
                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                >
                    <Plus className="size-4" />
                    Add address
                </Button>
            </div>

            {addresses.length === 0 ? (
                <p className="text-sm text-dawn-ink/55">No addresses added yet.</p>
            ) : (
                <div className="space-y-4">
                    {addresses.map((address, index) => (
                        <div
                            key={address._key}
                            className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 p-4 md:grid-cols-2"
                        >
                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Type</Label>
                                <Select
                                    value={address.address_type}
                                    onValueChange={(value) => updateRow(index, { address_type: value })}
                                >
                                    <SelectTrigger className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {addressTypes.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={nestedError(errors, 'addresses', index, 'address_type')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Visibility</Label>
                                <Select
                                    value={address.visibility}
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
                                <InputError message={nestedError(errors, 'addresses', index, 'visibility')} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label className="text-dawn-ink/70">Address line 1</Label>
                                <Input
                                    value={address.address_line_1}
                                    onChange={(e) => updateRow(index, { address_line_1: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'address_line_1')} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label className="text-dawn-ink/70">Address line 2</Label>
                                <Input
                                    value={address.address_line_2 ?? ''}
                                    onChange={(e) => updateRow(index, { address_line_2: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'address_line_2')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Suburb</Label>
                                <Input
                                    value={address.suburb ?? ''}
                                    onChange={(e) => updateRow(index, { suburb: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'suburb')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">City</Label>
                                <Input
                                    value={address.city ?? ''}
                                    onChange={(e) => updateRow(index, { city: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'city')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Province</Label>
                                <Input
                                    value={address.province ?? ''}
                                    onChange={(e) => updateRow(index, { province: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'province')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Country</Label>
                                <Input
                                    value={address.country ?? ''}
                                    onChange={(e) => updateRow(index, { country: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'country')} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-dawn-ink/70">Postal code</Label>
                                <Input
                                    value={address.postal_code ?? ''}
                                    onChange={(e) => updateRow(index, { postal_code: e.target.value })}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nestedError(errors, 'addresses', index, 'postal_code')} />
                            </div>

                            <div className="flex items-center gap-3 md:col-span-2">
                                <Checkbox
                                    id={`address-primary-${address._key}`}
                                    checked={address.is_primary}
                                    onCheckedChange={(checked) => updateRow(index, { is_primary: checked === true })}
                                    className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                />
                                <Label htmlFor={`address-primary-${address._key}`} className="font-normal text-dawn-ink/80">
                                    Primary address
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

            <InputError message={errors.addresses} />
        </section>
    );
}

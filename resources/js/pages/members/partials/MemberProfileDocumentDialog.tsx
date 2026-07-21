import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { MONTH_OPTIONS } from '@/pages/members/partials/types';
import { toPng } from 'html-to-image';
import { Download, FileText, Loader2, Printer } from 'lucide-react';
import moment from 'moment';
import { useCallback, useRef, useState, type ReactNode, type RefObject } from 'react';

interface ProfileContact {
    contact_type: string;
    contact_type_label?: string;
    contact_value: string;
    label?: string | null;
    is_primary?: boolean;
}

interface ProfileAddress {
    address_type_label?: string;
    address_line_1: string;
    address_line_2?: string | null;
    suburb?: string | null;
    city?: string | null;
    province?: string | null;
    country?: string | null;
    postal_code?: string | null;
    is_primary?: boolean;
}

interface ProfileEmployment {
    organisation_name?: string | null;
    position?: string | null;
    department?: string | null;
    business_address?: string | null;
    office_phone?: string | null;
    website?: string | null;
    started_at?: string | null;
    ended_at?: string | null;
    is_current?: boolean;
}

interface ProfileEmergencyContact {
    name: string;
    relationship?: string | null;
    phone?: string | null;
    alternative_phone?: string | null;
    email?: string | null;
    address?: string | null;
    is_primary?: boolean;
}

export interface MemberProfileDocumentMember {
    id: number;
    full_name: string;
    first_name?: string;
    middle_name?: string | null;
    last_name?: string;
    preferred_name?: string | null;
    family_listing?: string | null;
    official_member_id?: string | null;
    profile_photo_url?: string | null;
    member_type_label?: string | null;
    status_label?: string | null;
    member_since?: string | null;
    birthday_month?: number | null;
    birthday_day?: number | null;
    anniversary_month?: number | null;
    anniversary_day?: number | null;
    occupation?: string | null;
    notes?: string | null;
    club?: {
        name: string;
        code?: string | null;
        district?: { name: string; code?: string | null } | null;
    } | null;
    classification?: { name: string; code?: string | null } | null;
    contacts?: ProfileContact[];
    addresses?: ProfileAddress[];
    employments?: ProfileEmployment[];
    emergency_contacts?: ProfileEmergencyContact[];
}

interface MemberProfileDocumentDialogProps {
    member: MemberProfileDocumentMember;
    trigger?: ReactNode;
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function formatMonthDay(month?: number | null, day?: number | null): string {
    if (!month && !day) {
        return '—';
    }

    const monthLabel = MONTH_OPTIONS.find((option) => Number(option.value) === month)?.label;
    const parts = [monthLabel, day ? String(day) : null].filter(Boolean);

    return parts.join(' ') || '—';
}

function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return moment(value).format('D MMM YYYY');
}

function formatAddress(address: ProfileAddress): string {
    return [
        address.address_line_1,
        address.address_line_2,
        address.suburb,
        address.city,
        address.province,
        address.postal_code,
        address.country,
    ]
        .filter((part) => typeof part === 'string' && part.trim() !== '')
        .join(', ');
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section style={{ marginTop: 22 }}>
            <h3
                style={{
                    margin: 0,
                    paddingBottom: 6,
                    borderBottom: '2px solid #F7A81B',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: '#0B1F3A',
                }}
            >
                {title}
            </h3>
            <div style={{ marginTop: 12 }}>{children}</div>
        </section>
    );
}

function Field({ label, value }: { label: string; value?: string | null }) {
    return (
        <div>
            <p
                style={{
                    margin: 0,
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'rgba(11,31,58,0.45)',
                }}
            >
                {label}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.45, color: '#0B1F3A', fontWeight: 550 }}>
                {value && value.trim() !== '' ? value : '—'}
            </p>
        </div>
    );
}

function ProfileDocumentFace({
    member,
    documentRef,
}: {
    member: MemberProfileDocumentMember;
    documentRef?: RefObject<HTMLDivElement | null>;
}) {
    const contacts = member.contacts ?? [];
    const addresses = member.addresses ?? [];
    const employments = member.employments ?? [];
    const emergencyContacts = member.emergency_contacts ?? [];
    const issuedAt = moment().format('D MMM YYYY');

    return (
        <div
            ref={documentRef}
            style={{
                width: 794,
                minHeight: 1123,
                background: '#ffffff',
                color: '#0B1F3A',
                fontFamily: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
                boxSizing: 'border-box',
                padding: '40px 44px 36px',
                textAlign: 'left',
            }}
        >
            <header style={{ display: 'flex', justifyContent: 'space-between', gap: 24, alignItems: 'flex-start' }}>
                <div>
                    <p
                        style={{
                            margin: 0,
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: '0.24em',
                            textTransform: 'uppercase',
                            color: '#F7A81B',
                        }}
                    >
                        Rotary International
                    </p>
                    <h1 style={{ margin: '6px 0 0', fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
                        Member Profile Record
                    </h1>
                    <p style={{ margin: '6px 0 0', fontSize: 13, color: 'rgba(11,31,58,0.65)' }}>
                        {member.club?.name ?? 'Rotary Club of Harare Dawn'}
                        {member.club?.district?.name ? ` · ${member.club.district.name}` : ''}
                        {member.club?.district?.code ? ` (${member.club.district.code})` : ''}
                    </p>
                </div>
                <div
                    style={{
                        display: 'flex',
                        width: 52,
                        height: 52,
                        flexShrink: 0,
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#0B1F3A',
                        color: '#F7A81B',
                        fontSize: 16,
                        fontWeight: 800,
                    }}
                >
                    RC
                </div>
            </header>

            <div
                style={{
                    marginTop: 28,
                    display: 'flex',
                    gap: 24,
                    padding: 18,
                    background: 'linear-gradient(135deg, #f7fafc 0%, #fff6eb 100%)',
                    border: '1px solid rgba(11,31,58,0.08)',
                }}
            >
                <div
                    style={{
                        width: 96,
                        height: 96,
                        flexShrink: 0,
                        overflow: 'hidden',
                        background: '#0B1F3A',
                        color: '#F7A81B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 28,
                        fontWeight: 700,
                    }}
                >
                    {member.profile_photo_url ? (
                        <img
                            src={member.profile_photo_url}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    ) : (
                        initials(member.full_name)
                    )}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                    <p
                        style={{
                            margin: 0,
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: '0.16em',
                            textTransform: 'uppercase',
                            color: 'rgba(11,31,58,0.45)',
                        }}
                    >
                        Member
                    </p>
                    <h2 style={{ margin: '4px 0 0', fontSize: 28, lineHeight: 1.15, fontWeight: 700 }}>
                        {member.full_name}
                    </h2>
                    {member.preferred_name ? (
                        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(11,31,58,0.65)' }}>
                            Preferred name: {member.preferred_name}
                        </p>
                    ) : null}
                    <div
                        style={{
                            marginTop: 12,
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr',
                            gap: 12,
                        }}
                    >
                        <Field label="Official ID" value={member.official_member_id || `HDRD-${member.id}`} />
                        <Field label="Status" value={member.status_label} />
                        <Field label="Type" value={member.member_type_label} />
                    </div>
                </div>
            </div>

            <Section title="Membership details">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                    <Field label="Member since" value={formatDate(member.member_since)} />
                    <Field label="Classification" value={member.classification?.name} />
                    <Field label="Occupation" value={member.occupation} />
                    <Field label="Birthday" value={formatMonthDay(member.birthday_month, member.birthday_day)} />
                    <Field
                        label="Anniversary"
                        value={formatMonthDay(member.anniversary_month, member.anniversary_day)}
                    />
                    <Field label="Family listing" value={member.family_listing} />
                </div>
            </Section>

            <Section title="Contact information">
                {contacts.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 13, color: 'rgba(11,31,58,0.5)' }}>No contacts on record.</p>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                        {contacts.map((contact, index) => (
                            <Field
                                key={`${contact.contact_type}-${index}`}
                                label={`${contact.contact_type_label ?? contact.contact_type}${contact.is_primary ? ' (Primary)' : ''}`}
                                value={contact.contact_value}
                            />
                        ))}
                    </div>
                )}
            </Section>

            <Section title="Addresses">
                {addresses.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 13, color: 'rgba(11,31,58,0.5)' }}>No addresses on record.</p>
                ) : (
                    <div style={{ display: 'grid', gap: 12 }}>
                        {addresses.map((address, index) => (
                            <Field
                                key={index}
                                label={`${address.address_type_label ?? 'Address'}${address.is_primary ? ' (Primary)' : ''}`}
                                value={formatAddress(address)}
                            />
                        ))}
                    </div>
                )}
            </Section>

            <Section title="Employment">
                {employments.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 13, color: 'rgba(11,31,58,0.5)' }}>No employment records.</p>
                ) : (
                    <div style={{ display: 'grid', gap: 14 }}>
                        {employments.map((job, index) => (
                            <div
                                key={index}
                                style={{
                                    paddingBottom: 12,
                                    borderBottom:
                                        index < employments.length - 1 ? '1px solid rgba(11,31,58,0.08)' : 'none',
                                }}
                            >
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                    <Field
                                        label={`Organisation${job.is_current ? ' (Current)' : ''}`}
                                        value={job.organisation_name}
                                    />
                                    <Field label="Position" value={job.position} />
                                    <Field label="Department" value={job.department} />
                                    <Field label="Office phone" value={job.office_phone} />
                                    <Field label="Website" value={job.website} />
                                    <Field
                                        label="Tenure"
                                        value={
                                            [formatDate(job.started_at), formatDate(job.ended_at)]
                                                .filter((part) => part !== '—')
                                                .join(' – ') || '—'
                                        }
                                    />
                                </div>
                                {job.business_address ? (
                                    <div style={{ marginTop: 10 }}>
                                        <Field label="Business address" value={job.business_address} />
                                    </div>
                                ) : null}
                            </div>
                        ))}
                    </div>
                )}
            </Section>

            <Section title="Emergency contacts">
                {emergencyContacts.length === 0 ? (
                    <p style={{ margin: 0, fontSize: 13, color: 'rgba(11,31,58,0.5)' }}>
                        No emergency contacts on record.
                    </p>
                ) : (
                    <div style={{ display: 'grid', gap: 12 }}>
                        {emergencyContacts.map((contact, index) => (
                            <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                <Field
                                    label={`Name${contact.is_primary ? ' (Primary)' : ''}`}
                                    value={contact.name}
                                />
                                <Field label="Relationship" value={contact.relationship} />
                                <Field label="Phone" value={contact.phone} />
                                <Field label="Alternative phone" value={contact.alternative_phone} />
                                <Field label="Email" value={contact.email} />
                                <Field label="Address" value={contact.address} />
                            </div>
                        ))}
                    </div>
                )}
            </Section>

            {member.notes ? (
                <Section title="Notes">
                    <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{member.notes}</p>
                </Section>
            ) : null}

            <footer
                style={{
                    marginTop: 28,
                    paddingTop: 14,
                    borderTop: '1px solid rgba(11,31,58,0.12)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 16,
                    fontSize: 11,
                    color: 'rgba(11,31,58,0.5)',
                }}
            >
                <span>Issued {issuedAt} · Rotary Club of Harare Dawn</span>
                <span>Confidential membership record</span>
            </footer>
        </div>
    );
}

export default function MemberProfileDocumentDialog({ member, trigger }: MemberProfileDocumentDialogProps) {
    const documentRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fileBase = `member-profile-${slugify(member.full_name)}-${member.official_member_id || member.id}`;

    const handleDownload = useCallback(async () => {
        if (!documentRef.current) {
            return;
        }

        setExporting(true);
        setError(null);

        try {
            const dataUrl = await toPng(documentRef.current, {
                cacheBust: true,
                pixelRatio: 2,
                backgroundColor: '#ffffff',
            });

            const link = document.createElement('a');
            link.download = `${fileBase}.png`;
            link.href = dataUrl;
            link.click();
        } catch {
            setError('Could not export the document image. Try again or use Print / Save as PDF.');
        } finally {
            setExporting(false);
        }
    }, [fileBase]);

    const handlePrint = useCallback(() => {
        if (!documentRef.current) {
            return;
        }

        setError(null);

        const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=900,height=1100');

        if (!printWindow) {
            setError('Pop-up blocked. Allow pop-ups for this site to print or save as PDF.');
            return;
        }

        const markup = documentRef.current.outerHTML;

        printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Member profile — ${member.full_name.replace(/</g, '')}</title>
  <style>
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  </style>
</head>
<body>${markup}</body>
</html>`);
        printWindow.document.close();

        const triggerPrint = () => {
            printWindow.focus();
            printWindow.print();
        };

        if (printWindow.document.readyState === 'complete') {
            setTimeout(triggerPrint, 250);
        } else {
            printWindow.onload = () => setTimeout(triggerPrint, 250);
        }
    }, [member.full_name]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger ?? (
                    <Button
                        variant="outline"
                        className="rounded-sm border-dawn-navy/20 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-white/20 dark:text-dawn-foam dark:hover:bg-white/10"
                    >
                        <FileText className="size-4" />
                        Export profile
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="flex max-h-[92vh] w-[min(96vw,900px)] max-w-[900px] flex-col overflow-hidden border-dawn-navy/10 bg-white p-0 sm:rounded-sm dark:border-white/10 dark:bg-dawn-panel">
                <div className="shrink-0 border-b border-dawn-navy/8 px-5 py-4 sm:px-6 dark:border-white/10">
                    <DialogHeader>
                        <DialogTitle className="text-dawn-navy dark:text-dawn-foam">Member profile document</DialogTitle>
                        <DialogDescription className="text-dawn-ink/60 dark:text-dawn-foam/60">
                            Professional record for {member.full_name}. Print or save as PDF from the print dialog, or
                            download a PNG.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto bg-dawn-mist/40 px-4 py-5 dark:bg-white/5 sm:px-6">
                    <div className="mx-auto w-fit rounded-sm border border-dawn-navy/10 bg-white shadow-sm dark:border-white/10">
                        <ProfileDocumentFace member={member} documentRef={documentRef} />
                    </div>
                </div>

                {error && (
                    <p className="shrink-0 border-t border-rose-200 bg-rose-50 px-5 py-2 text-sm text-rose-700 sm:px-6 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                        {error}
                    </p>
                )}

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-dawn-navy/8 bg-white px-5 py-4 sm:px-6 dark:border-white/10 dark:bg-dawn-panel">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrint}
                        disabled={exporting}
                        className="cursor-pointer rounded-sm border-dawn-navy/20 text-dawn-navy dark:border-white/20 dark:text-dawn-foam"
                    >
                        <Printer className="size-4" />
                        Print / Save PDF
                    </Button>
                    <Button
                        type="button"
                        onClick={handleDownload}
                        disabled={exporting}
                        className="cursor-pointer rounded-sm bg-dawn-gold font-semibold text-dawn-navy hover:bg-[#ffc14d]"
                    >
                        {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                        {exporting ? 'Exporting…' : 'Download PNG'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

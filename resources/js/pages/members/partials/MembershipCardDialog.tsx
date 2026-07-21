import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { toPng } from 'html-to-image';
import { Download, IdCard, Loader2, Printer } from 'lucide-react';
import moment from 'moment';
import { useCallback, useRef, useState, type ReactNode, type RefObject } from 'react';

export interface MembershipCardMember {
    id: number;
    full_name: string;
    official_member_id?: string | null;
    profile_photo_path?: string | null;
    profile_photo_url?: string | null;
    member_type_label?: string | null;
    status_label?: string | null;
    member_since?: string | null;
    club?: {
        name: string;
        code?: string | null;
        district?: { name: string; code?: string | null } | null;
    } | null;
    classification?: { name: string } | null;
}

interface MembershipCardDialogProps {
    member: MembershipCardMember;
    primaryPhone?: string | null;
    trigger?: ReactNode;
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
}

function formatMemberSince(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return moment(value).format('MMM YYYY');
}

function MembershipCardFace({
    member,
    primaryPhone,
    cardRef,
}: {
    member: MembershipCardMember;
    primaryPhone?: string | null;
    cardRef?: RefObject<HTMLDivElement | null>;
}) {
    const clubName = member.club?.name ?? 'Rotary Club';
    const districtName = member.club?.district?.name;
    const districtCode = member.club?.district?.code;

    return (
        <div
            ref={cardRef}
            style={{
                position: 'relative',
                overflow: 'hidden',
                width: 760,
                height: 440,
                background: 'linear-gradient(145deg, #0B1F3A 0%, #184E8A 52%, #0B1F3A 100%)',
                fontFamily: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
                color: '#ffffff',
                textAlign: 'left',
                boxSizing: 'border-box',
            }}
        >
            <div
                style={{
                    pointerEvents: 'none',
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.4,
                    background:
                        'radial-gradient(ellipse 55% 50% at 100% 0%, rgba(247,168,27,0.35) 0%, transparent 55%), radial-gradient(ellipse 40% 45% at 0% 100%, rgba(247,168,27,0.18) 0%, transparent 50%)',
                }}
            />
            <div style={{ position: 'absolute', top: 0, right: 0, left: 0, height: 6, background: '#F7A81B' }} />
            <div style={{ position: 'absolute', right: 0, bottom: 0, left: 0, height: 6, background: '#F7A81B' }} />

            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    height: '100%',
                    flexDirection: 'column',
                    padding: 24,
                    boxSizing: 'border-box',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20 }}>
                    <div>
                        <p
                            style={{
                                margin: 0,
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: '0.28em',
                                textTransform: 'uppercase',
                                color: '#F7A81B',
                            }}
                        >
                            Rotary International
                        </p>
                        <h2
                            style={{
                                margin: '4px 0 0',
                                fontSize: 22,
                                fontWeight: 650,
                                letterSpacing: '-0.02em',
                                color: '#ffffff',
                            }}
                        >
                            {clubName}
                        </h2>
                        {(districtName || districtCode) && (
                            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>
                                {[districtName, districtCode].filter(Boolean).join(' · ')}
                            </p>
                        )}
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            width: 48,
                            height: 48,
                            flexShrink: 0,
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 2,
                            background: '#F7A81B',
                            color: '#0B1F3A',
                            fontSize: 16,
                            fontWeight: 800,
                            letterSpacing: '0.04em',
                        }}
                    >
                        RC
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 22,
                        display: 'flex',
                        flex: 1,
                        alignItems: 'center',
                        gap: 24,
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            width: 124,
                            height: 124,
                            flexShrink: 0,
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            borderRadius: 2,
                            background: 'rgba(255,255,255,0.08)',
                            color: '#F7A81B',
                            fontSize: 32,
                            fontWeight: 650,
                            letterSpacing: '0.04em',
                            boxShadow: 'inset 0 0 0 2px rgba(247,168,27,0.45)',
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
                                fontSize: 11,
                                fontWeight: 700,
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.55)',
                            }}
                        >
                            Membership card
                        </p>
                        <h3
                            style={{
                                margin: '4px 0 0',
                                fontSize: 26,
                                lineHeight: 1.15,
                                fontWeight: 650,
                                color: '#ffffff',
                            }}
                        >
                            {member.full_name}
                        </h3>

                        <div
                            style={{
                                marginTop: 14,
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                columnGap: 20,
                                rowGap: 10,
                            }}
                        >
                            <div>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: 10,
                                        fontWeight: 700,
                                        letterSpacing: '0.16em',
                                        textTransform: 'uppercase',
                                        color: 'rgba(255,255,255,0.45)',
                                    }}
                                >
                                    Member ID
                                </p>
                                <p
                                    style={{
                                        margin: '4px 0 0',
                                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                                        fontSize: 16,
                                        fontWeight: 700,
                                        color: '#F7A81B',
                                    }}
                                >
                                    {member.official_member_id || `HDRD-${member.id}`}
                                </p>
                            </div>
                            <div>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: 10,
                                        fontWeight: 700,
                                        letterSpacing: '0.16em',
                                        textTransform: 'uppercase',
                                        color: 'rgba(255,255,255,0.45)',
                                    }}
                                >
                                    Member since
                                </p>
                                <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 550, color: '#ffffff' }}>
                                    {formatMemberSince(member.member_since)}
                                </p>
                            </div>
                            <div>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: 10,
                                        fontWeight: 700,
                                        letterSpacing: '0.16em',
                                        textTransform: 'uppercase',
                                        color: 'rgba(255,255,255,0.45)',
                                    }}
                                >
                                    Classification
                                </p>
                                <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 550, color: '#ffffff' }}>
                                    {member.classification?.name || '—'}
                                </p>
                            </div>
                            <div>
                                <p
                                    style={{
                                        margin: 0,
                                        fontSize: 10,
                                        fontWeight: 700,
                                        letterSpacing: '0.16em',
                                        textTransform: 'uppercase',
                                        color: 'rgba(255,255,255,0.45)',
                                    }}
                                >
                                    Type
                                </p>
                                <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 550, color: '#ffffff' }}>
                                    {member.member_type_label || '—'}
                                </p>
                            </div>
                        </div>

                        {primaryPhone ? (
                            <p style={{ margin: '16px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>
                                <span style={{ color: 'rgba(255,255,255,0.45)' }}>Phone · </span>
                                {primaryPhone}
                            </p>
                        ) : null}
                    </div>
                </div>

                <div
                    style={{
                        marginTop: 16,
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        borderTop: '1px solid rgba(255,255,255,0.15)',
                        paddingTop: 12,
                    }}
                >
                    <div>
                        <p
                            style={{
                                margin: 0,
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: '0.18em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.45)',
                            }}
                        >
                            Status
                        </p>
                        <p style={{ margin: '4px 0 0', fontSize: 14, fontWeight: 700, color: '#F7A81B' }}>
                            {member.status_label || 'Active'}
                        </p>
                    </div>
                    <p
                        style={{
                            margin: 0,
                            maxWidth: 280,
                            textAlign: 'right',
                            fontSize: 11,
                            lineHeight: 1.5,
                            color: 'rgba(255,255,255,0.5)',
                        }}
                    >
                        Service above self · Issued by Rotary Club of Harare Dawn
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function MembershipCardDialog({
    member,
    primaryPhone,
    trigger,
}: MembershipCardDialogProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fileBase = `membership-card-${slugify(member.full_name)}-${member.official_member_id || member.id}`;

    const handleDownload = useCallback(async () => {
        if (!cardRef.current) {
            return;
        }

        setExporting(true);
        setError(null);

        try {
            const dataUrl = await toPng(cardRef.current, {
                cacheBust: true,
                pixelRatio: 2,
                backgroundColor: '#0B1F3A',
            });

            const link = document.createElement('a');
            link.download = `${fileBase}.png`;
            link.href = dataUrl;
            link.click();
        } catch {
            setError('Could not export the card image. Try again or use Print instead.');
        } finally {
            setExporting(false);
        }
    }, [fileBase]);

    const handlePrint = useCallback(() => {
        if (!cardRef.current) {
            return;
        }

        setError(null);

        const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=960,height=700');

        if (!printWindow) {
            setError('Pop-up blocked. Allow pop-ups for this site to print the card.');
            return;
        }

        const markup = cardRef.current.outerHTML;

        printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Membership card — ${member.full_name.replace(/</g, '')}</title>
  <style>
    @page { size: landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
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
                        <IdCard className="size-4" />
                        Membership card
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="w-[min(96vw,860px)] max-w-[860px] overflow-hidden border-dawn-navy/10 bg-white p-0 sm:rounded-sm dark:border-white/10 dark:bg-dawn-panel">
                <div className="border-b border-dawn-navy/8 px-5 py-4 sm:px-6 dark:border-white/10">
                    <DialogHeader>
                        <DialogTitle className="text-dawn-navy dark:text-dawn-foam">Membership card</DialogTitle>
                        <DialogDescription className="text-dawn-ink/60 dark:text-dawn-foam/60">
                            Preview, download as PNG, or print a branded card for {member.full_name}.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="bg-dawn-mist/40 px-5 py-5 dark:bg-white/5 sm:px-6">
                    <div className="flex justify-center rounded-sm border border-dawn-navy/10 bg-dawn-navy/5 p-3 shadow-inner dark:border-white/10 dark:bg-white/5">
                        <MembershipCardFace
                            member={member}
                            primaryPhone={primaryPhone}
                            cardRef={cardRef}
                        />
                    </div>
                    <p className="mt-3 text-center text-xs text-dawn-ink/50 dark:text-dawn-foam/50">
                        Card size 760×440
                    </p>
                </div>

                {error && (
                    <p className="border-t border-rose-200 bg-rose-50 px-5 py-2 text-sm text-rose-700 sm:px-6 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                        {error}
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dawn-navy/8 bg-white px-5 py-4 sm:px-6 dark:border-white/10 dark:bg-dawn-panel">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrint}
                        disabled={exporting}
                        className="cursor-pointer rounded-sm border-dawn-navy/20 text-dawn-navy dark:border-white/20 dark:text-dawn-foam"
                    >
                        <Printer className="size-4" />
                        Print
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

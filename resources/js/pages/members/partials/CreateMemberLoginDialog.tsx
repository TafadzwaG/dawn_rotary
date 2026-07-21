import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from '@inertiajs/react';
import { KeyRound, Loader2 } from 'lucide-react';
import { FormEvent, useEffect, useState, type ReactNode } from 'react';

export interface CreateMemberLoginMember {
    id: number;
    full_name: string;
    has_login?: boolean;
    login_email?: string | null;
    user_id?: number | null;
}

interface CreateMemberLoginDialogProps {
    member: CreateMemberLoginMember;
    trigger?: ReactNode;
}

export default function CreateMemberLoginDialog({ member, trigger }: CreateMemberLoginDialogProps) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        email: member.login_email ?? '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        if (open) {
            setData({
                email: member.login_email ?? '',
                password: '',
                password_confirmation: '',
            });
            clearErrors();
        }
    }, [open, member.login_email, member.id]);

    if (member.has_login) {
        return null;
    }

    const submit = (event: FormEvent) => {
        event.preventDefault();

        post(route('members.create-login', member.id), {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                reset('password', 'password_confirmation');
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger ?? (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="cursor-pointer rounded-sm border-dawn-navy/20 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-white/20 dark:text-dawn-foam dark:hover:bg-white/10"
                    >
                        <KeyRound className="size-3.5" />
                        Create login
                    </Button>
                )}
            </DialogTrigger>

            <DialogContent className="border-dawn-navy/10 bg-white sm:rounded-sm dark:border-white/10 dark:bg-dawn-panel">
                <DialogHeader>
                    <DialogTitle className="text-dawn-navy dark:text-dawn-foam">Create login for {member.full_name}</DialogTitle>
                    <DialogDescription className="text-dawn-ink/60 dark:text-dawn-foam/60">
                        Creates a member user account with a one-time password. They must change it on first login.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor={`login-email-${member.id}`} className="text-dawn-ink/70">
                            Email
                        </Label>
                        <Input
                            id={`login-email-${member.id}`}
                            type="email"
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                            placeholder={member.login_email ? undefined : 'No email on file — enter one'}
                            className="border-dawn-navy/15 bg-white dark:border-white/15 dark:bg-dawn-panel"
                            required
                            autoComplete="off"
                        />
                        <InputError message={errors.email} />
                        {!member.login_email && (
                            <p className="text-xs text-dawn-ink/55 dark:text-dawn-foam/55">
                                This member has no email contact yet. The address you enter will also be saved on their
                                profile.
                            </p>
                        )}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`login-password-${member.id}`} className="text-dawn-ink/70">
                            One-time password
                        </Label>
                        <Input
                            id={`login-password-${member.id}`}
                            type="password"
                            value={data.password}
                            onChange={(event) => setData('password', event.target.value)}
                            className="border-dawn-navy/15 bg-white dark:border-white/15 dark:bg-dawn-panel"
                            required
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`login-password-confirmation-${member.id}`} className="text-dawn-ink/70">
                            Confirm password
                        </Label>
                        <Input
                            id={`login-password-confirmation-${member.id}`}
                            type="password"
                            value={data.password_confirmation}
                            onChange={(event) => setData('password_confirmation', event.target.value)}
                            className="border-dawn-navy/15 bg-white dark:border-white/15 dark:bg-dawn-panel"
                            required
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password_confirmation} />
                    </div>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            className="cursor-pointer rounded-sm border-dawn-navy/20 text-dawn-navy dark:border-white/20 dark:text-dawn-foam"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="cursor-pointer rounded-sm bg-dawn-gold font-semibold text-dawn-navy hover:bg-[#ffc14d]"
                        >
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
                            {processing ? 'Creating…' : 'Create login'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

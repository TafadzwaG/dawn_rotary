import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';

export default function ForceChangePassword() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, put, errors, processing, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.force-change.update'), {
            onSuccess: () => reset(),
            onError: (formErrors) => {
                if (formErrors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (formErrors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <AuthLayout
            title="Change your password"
            description="You must set a new password before continuing to your account."
        >
            <Head title="Change password">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=fraunces:500,600,700|source-sans-3:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="grid gap-2">
                    <Label htmlFor="current_password" className="text-dawn-ink">
                        Current password
                    </Label>
                    <Input
                        id="current_password"
                        ref={currentPasswordInput}
                        type="password"
                        required
                        autoFocus
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        autoComplete="current-password"
                        placeholder="Current password"
                        className="border-dawn-navy/25 bg-white text-dawn-navy dark:text-dawn-foam placeholder:text-dawn-ink/45 caret-dawn-navy shadow-sm focus-visible:ring-dawn-blue dark:border-dawn-navy/30 dark:border-white/25 dark:bg-white dark:bg-dawn-panel dark:text-dawn-navy dark:text-dawn-foam dark:placeholder:text-dawn-ink/45"
                    />
                    <InputError message={errors.current_password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password" className="text-dawn-ink">
                        New password
                    </Label>
                    <Input
                        id="password"
                        ref={passwordInput}
                        type="password"
                        required
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        placeholder="New password"
                        className="border-dawn-navy/25 bg-white text-dawn-navy dark:text-dawn-foam placeholder:text-dawn-ink/45 caret-dawn-navy shadow-sm focus-visible:ring-dawn-blue dark:border-dawn-navy/30 dark:border-white/25 dark:bg-white dark:bg-dawn-panel dark:text-dawn-navy dark:text-dawn-foam dark:placeholder:text-dawn-ink/45"
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation" className="text-dawn-ink">
                        Confirm password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        required
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        placeholder="Confirm password"
                        className="border-dawn-navy/25 bg-white text-dawn-navy dark:text-dawn-foam placeholder:text-dawn-ink/45 caret-dawn-navy shadow-sm focus-visible:ring-dawn-blue dark:border-dawn-navy/30 dark:border-white/25 dark:bg-white dark:bg-dawn-panel dark:text-dawn-navy dark:text-dawn-foam dark:placeholder:text-dawn-ink/45"
                    />
                    <InputError message={errors.password_confirmation} />
                </div>

                <Button
                    type="submit"
                    disabled={processing}
                    className="mt-1 w-full rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                >
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Update password
                </Button>
            </form>
        </AuthLayout>
    );
}

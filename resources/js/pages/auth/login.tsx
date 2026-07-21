import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
}

export default function Login({ status, canResetPassword, canRegister }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Welcome back" description="Sign in to your Harare Dawn member account">
            <Head title="Log in">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=fraunces:500,600,700|source-sans-3:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            {status && (
                <div className="mb-4 border border-dawn-blue/20 bg-dawn-mist dark:bg-dawn-panel px-3 py-2 text-center text-sm font-medium text-dawn-blue dark:text-dawn-sky">
                    {status}
                </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="grid gap-2">
                    <Label htmlFor="email" className="text-dawn-ink">
                        Email address
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        required
                        autoFocus
                        tabIndex={1}
                        autoComplete="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="you@example.com"
                        className="border-dawn-navy/25 bg-white text-dawn-navy dark:text-dawn-foam placeholder:text-dawn-ink/45 caret-dawn-navy shadow-sm focus-visible:ring-dawn-blue dark:border-dawn-navy/30 dark:border-white/25 dark:bg-white dark:bg-dawn-panel dark:text-dawn-navy dark:text-dawn-foam dark:placeholder:text-dawn-ink/45"
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="grid gap-2">
                    <div className="flex items-center">
                        <Label htmlFor="password" className="text-dawn-ink">
                            Password
                        </Label>
                        {canResetPassword && (
                            <TextLink
                                href={route('password.request')}
                                className="ml-auto text-sm text-dawn-blue dark:text-dawn-sky"
                                tabIndex={5}
                            >
                                Forgot password?
                            </TextLink>
                        )}
                    </div>
                    <Input
                        id="password"
                        type="password"
                        required
                        tabIndex={2}
                        autoComplete="current-password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Password"
                        className="border-dawn-navy/25 bg-white text-dawn-navy dark:text-dawn-foam placeholder:text-dawn-ink/45 caret-dawn-navy shadow-sm focus-visible:ring-dawn-blue dark:border-dawn-navy/30 dark:border-white/25 dark:bg-white dark:bg-dawn-panel dark:text-dawn-navy dark:text-dawn-foam dark:placeholder:text-dawn-ink/45"
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="flex items-center space-x-3">
                    <Checkbox
                        id="remember"
                        name="remember"
                        checked={data.remember}
                        onCheckedChange={(checked) => setData('remember', checked === true)}
                        tabIndex={3}
                        className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                    />
                    <Label htmlFor="remember" className="text-dawn-ink/80">
                        Remember me
                    </Label>
                </div>

                <Button
                    type="submit"
                    tabIndex={4}
                    disabled={processing}
                    className="mt-1 w-full rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                >
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Log in
                </Button>

                {canRegister && (
                    <p className="text-center text-sm text-dawn-ink/65">
                        Don&apos;t have an account?{' '}
                        <TextLink href={route('register')} tabIndex={6} className="text-dawn-blue dark:text-dawn-sky">
                            Sign up
                        </TextLink>
                    </p>
                )}
            </form>
        </AuthLayout>
    );
}

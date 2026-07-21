import { Link } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="font-landing relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 90% 55% at 50% 110%, rgba(247,168,27,0.38) 0%, transparent 52%), radial-gradient(ellipse 55% 40% at 12% 20%, rgba(255,246,235,0.14) 0%, transparent 48%), linear-gradient(165deg, #06101c 0%, #0f2d55 38%, #2f5f96 68%, #c9a06a 92%, #fff6eb 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.06]"
                style={{
                    backgroundImage:
                        'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
                }}
            />

            <div className="relative z-10 w-full max-w-md">
                <div className="mb-8 flex flex-col items-center text-center">
                    <Link href={route('home')} className="transition hover:opacity-90">
                        <img
                            src="/images/rotary-harare-dawn.png"
                            alt="Rotary Harare Dawn"
                            className="h-14 w-auto sm:h-16"
                        />
                    </Link>
                    <p className="mt-4 text-xs font-semibold tracking-[0.22em] text-white/70 uppercase">
                        Rotary Club of Harare Dawn
                    </p>
                </div>

                <div className="border border-white/50 bg-dawn-cream/95 p-7 text-dawn-navy shadow-[0_24px_60px_rgba(6,16,28,0.28)] backdrop-blur-sm sm:p-9 [&_input]:border-dawn-navy/25 [&_input]:bg-white [&_input]:text-dawn-navy [&_input]:placeholder:text-dawn-ink/45 [&_input]:caret-dawn-navy [&_input]:shadow-sm [&_input]:focus-visible:ring-dawn-blue dark:[&_input]:border-dawn-navy/30 dark:[&_input]:bg-white dark:[&_input]:text-dawn-navy dark:[&_input]:placeholder:text-dawn-ink/45">
                    <div className="mb-7 space-y-2 text-center">
                        <h1 className="font-display text-2xl font-semibold tracking-tight text-dawn-navy sm:text-[1.7rem]">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm leading-relaxed text-dawn-ink/70">{description}</p>
                        )}
                    </div>
                    {children}
                </div>

                <p className="mt-6 text-center text-sm text-white/75">
                    <Link href={route('home')} className="font-medium text-dawn-gold underline-offset-4 hover:underline">
                        ← Back to home
                    </Link>
                </p>
            </div>
        </div>
    );
}

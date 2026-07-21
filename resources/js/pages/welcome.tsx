import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const FACEBOOK_URL = 'https://www.facebook.com/hararedawn2017/';
const FACEBOOK_PHOTOS_URL = 'https://www.facebook.com/hararedawn2017/photos';
const CONTACT_EMAIL = 'hararedawn@gmail.com';
const CONTACT_PHONE = '+263 XX XXX XXXX';
const MEETING_LINE = 'Wednesdays · 06:45 · Rotary Centre, 60 Colquhoun Street, Harare';

const navItems = [
    { href: '#about', label: 'About' },
    { href: '#focus', label: 'Focus' },
    { href: '#projects', label: 'Projects' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#community', label: 'Community' },
    { href: '#involve', label: 'Get involved' },
] as const;

const galleryPhotos = [
    {
        src: '/images/club/hero-cover.jpg',
        alt: 'Members of Rotary Club of Harare Dawn gathered together',
    },
    {
        src: '/images/club/gallery-1.jpg',
        alt: 'Rotary Four-Way Test shared by Harare Dawn',
    },
    {
        src: '/images/club/gallery-2.jpg',
        alt: 'Rotary Harare Dawn club identity',
    },
] as const;

const focusAreas = [
    {
        title: 'Health & mobility',
        body: 'Restoring dignity through mobility support and health-focused community partnerships across Zimbabwe.',
    },
    {
        title: 'Water & literacy',
        body: 'Clean water and learning spaces that help schools and communities thrive for the long term.',
    },
    {
        title: 'Youth & dignity',
        body: 'Practical care for young people — from sanitary support to safer, more hopeful daily life.',
    },
] as const;

const projects = [
    {
        title: 'Wheelchair distribution',
        body: 'Partnering to identify people without access to mobility aids — from rural hospitals to accident and stroke survivors — and deliver wheelchairs that restore independence.',
        tag: 'Health',
    },
    {
        title: 'Water & reading spaces',
        body: 'Supporting schools with boreholes, water infrastructure, and reading shelters so learners can study with confidence and communities can rely on clean water.',
        tag: 'Education',
    },
    {
        title: 'Pad Drive & children’s homes',
        body: 'Providing sanitary wear for underprivileged girls and supporting children’s homes with practical donations that meet immediate needs.',
        tag: 'Youth',
    },
    {
        title: 'Accessibility & sight',
        body: 'Backing initiatives such as Dorothy Duncan Braille Library support and tools that help people with visual impairments stay connected.',
        tag: 'Inclusion',
    },
] as const;

function scrollToHash(hash: string) {
    const el = document.querySelector(hash);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [heroOffset, setHeroOffset] = useState(0);

    useEffect(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const onScroll = () => {
            const y = window.scrollY;
            setScrolled(y > 24);
            if (!reduceMotion) {
                setHeroOffset(Math.min(y * 0.28, 140));
            }
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]');

        if (reduceMotion) {
            nodes.forEach((node) => node.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.05, rootMargin: '0px 0px -40px 0px' },
        );

        nodes.forEach((node) => {
            const rect = node.getBoundingClientRect();
            const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
            if (inView) {
                node.classList.add('is-visible');
            } else {
                observer.observe(node);
            }
        });

        return () => observer.disconnect();
    }, []);

    function handleNavClick(href: string) {
        setMenuOpen(false);
        scrollToHash(href);
    }

    return (
        <>
            <Head title="Rotary Harare Dawn">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=fraunces:500,600,700|source-sans-3:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="font-landing min-h-screen bg-dawn-cream text-dawn-ink antialiased">
                <style>{`
                    .reveal {
                        opacity: 0;
                        transition:
                            opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                            transform 0.85s cubic-bezier(0.22, 1, 0.36, 1),
                            filter 0.85s cubic-bezier(0.22, 1, 0.36, 1);
                        transition-delay: var(--reveal-delay, 0ms);
                        will-change: opacity, transform;
                    }
                    .reveal-up {
                        transform: translate3d(0, 2.5rem, 0);
                        filter: blur(2px);
                    }
                    .reveal-left {
                        transform: translate3d(-2.25rem, 0, 0);
                        filter: blur(2px);
                    }
                    .reveal-right {
                        transform: translate3d(2.25rem, 0, 0);
                        filter: blur(2px);
                    }
                    .reveal-scale {
                        transform: translate3d(0, 1.25rem, 0) scale(0.94);
                        filter: blur(2px);
                    }
                    .reveal.is-visible {
                        opacity: 1;
                        transform: translate3d(0, 0, 0) scale(1);
                        filter: blur(0);
                    }
                    .title-line {
                        position: relative;
                    }
                    .title-line::after {
                        content: '';
                        display: block;
                        width: 0;
                        height: 3px;
                        margin-top: 0.85rem;
                        background: linear-gradient(90deg, #f7a81b 0%, #1d4f91 100%);
                        transition: width 0.9s cubic-bezier(0.22, 1, 0.36, 1);
                        transition-delay: calc(var(--reveal-delay, 0ms) + 180ms);
                    }
                    .reveal.is-visible .title-line::after,
                    .title-line.is-visible::after {
                        width: 4.5rem;
                    }
                    .hero-media {
                        transition: transform 0.1s linear;
                        will-change: transform;
                    }
                    .hero-rise {
                        animation: heroRise 1.05s cubic-bezier(0.22, 1, 0.36, 1) both;
                    }
                    .hero-rise-delay-1 { animation-delay: 0.12s; }
                    .hero-rise-delay-2 { animation-delay: 0.24s; }
                    .hero-rise-delay-3 { animation-delay: 0.38s; }
                    .hero-rise-delay-4 { animation-delay: 0.5s; }
                    @keyframes heroRise {
                        from { opacity: 0; transform: translate3d(0, 22px, 0); }
                        to { opacity: 1; transform: translate3d(0, 0, 0); }
                    }
                    @media (prefers-reduced-motion: reduce) {
                        .reveal,
                        .reveal-up,
                        .reveal-left,
                        .reveal-right,
                        .reveal-scale,
                        .hero-rise {
                            opacity: 1 !important;
                            transform: none !important;
                            filter: none !important;
                            animation: none !important;
                            transition: none !important;
                        }
                        .title-line::after {
                            width: 4.5rem !important;
                            transition: none !important;
                        }
                        .hero-media {
                            transition: none !important;
                        }
                    }
                `}</style>

                <header
                    className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
                        scrolled || menuOpen
                            ? 'border-b border-white/10 bg-dawn-navy/95 backdrop-blur-md'
                            : 'bg-transparent'
                    }`}
                >
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                        <a href="#top" className="shrink-0" onClick={() => setMenuOpen(false)}>
                            <img
                                src="/images/rotary-harare-dawn.png"
                                alt="Rotary Harare Dawn"
                                className="h-11 w-auto sm:h-12"
                            />
                        </a>

                        <nav className="hidden items-center gap-7 lg:flex">
                            {navItems.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleNavClick(item.href);
                                    }}
                                    className="text-sm font-medium text-white/85 transition hover:text-dawn-gold"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>

                        <div className="flex items-center gap-2 sm:gap-3">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="rounded-sm bg-dawn-gold px-3 py-1.5 text-sm font-semibold text-dawn-navy transition hover:bg-[#ffc14d] sm:px-4"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <Link
                                    href={route('login')}
                                    className="rounded-sm border border-white/35 px-3 py-1.5 text-sm font-semibold text-white transition hover:border-dawn-gold hover:text-dawn-gold sm:px-4"
                                >
                                    Log in
                                </Link>
                            )}
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-sm border border-white/25 p-2 text-white lg:hidden"
                                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                                onClick={() => setMenuOpen((open) => !open)}
                            >
                                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    {menuOpen && (
                        <div className="border-t border-white/10 bg-dawn-navy/98 px-4 py-4 lg:hidden">
                            <div className="flex flex-col gap-3">
                                {navItems.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNavClick(item.href);
                                        }}
                                        className="text-base font-medium text-white/90"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </header>

                <main id="top">
                    <section className="relative min-h-[100svh] overflow-hidden text-white">
                        <div className="absolute inset-0 overflow-hidden">
                            <img
                                src="/images/club/hero-cover.jpg"
                                alt="Rotary Club of Harare Dawn members"
                                className="hero-media h-[120%] w-full object-cover object-[center_22%]"
                                style={{ transform: `translate3d(0, ${heroOffset}px, 0) scale(1.08)` }}
                            />
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'linear-gradient(180deg, rgba(6,16,28,0.78) 0%, rgba(15,45,85,0.62) 42%, rgba(47,95,150,0.45) 68%, rgba(255,246,235,0.92) 100%), radial-gradient(ellipse 90% 50% at 50% 100%, rgba(247,168,27,0.28) 0%, transparent 55%)',
                                }}
                            />
                        </div>

                        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20 lg:justify-center lg:px-8 lg:pb-24 lg:pt-32">
                            <div className="max-w-2xl">
                                <img
                                    src="/images/rotary-harare-dawn.png"
                                    alt="Rotary Harare Dawn"
                                    className="hero-rise mb-7 h-16 w-auto sm:h-20 lg:h-24"
                                />
                                <h1 className="font-display hero-rise hero-rise-delay-1 text-4xl leading-[1.1] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                                    Service that rises with the dawn
                                </h1>
                                <p className="hero-rise hero-rise-delay-2 mt-5 max-w-xl text-lg leading-relaxed text-white/92 sm:text-xl">
                                    Known as the Early Birds — neighbours and problem-solvers in Harare gathering each
                                    week to turn fellowship into lasting change across Zimbabwe.
                                </p>
                                <div className="hero-rise hero-rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
                                    <a
                                        href="#involve"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNavClick('#involve');
                                        }}
                                        className="inline-flex items-center rounded-sm bg-dawn-gold px-5 py-3 text-sm font-semibold text-dawn-navy transition hover:bg-[#ffc14d]"
                                    >
                                        Get involved
                                    </a>
                                    <a
                                        href={FACEBOOK_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center rounded-sm border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:border-dawn-gold hover:text-dawn-gold"
                                    >
                                        Follow on Facebook
                                    </a>
                                </div>
                                <p className="hero-rise hero-rise-delay-4 mt-8 text-sm text-white/80">
                                    <span className="tracking-[0.16em] text-dawn-gold uppercase">Meet with us</span>
                                    <span className="mt-1 block text-base text-white/90">{MEETING_LINE}</span>
                                </p>
                            </div>
                        </div>
                    </section>

                    <section id="gallery" className="scroll-mt-24 bg-dawn-cream px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                        <div className="mx-auto max-w-6xl">
                            <div
                                className="reveal reveal-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
                                data-reveal
                            >
                                <div className="max-w-2xl">
                                    <p className="text-sm font-semibold tracking-[0.2em] text-dawn-blue uppercase">
                                        From our Facebook
                                    </p>
                                    <h2 className="font-display title-line mt-3 text-3xl font-semibold text-dawn-navy sm:text-4xl">
                                        Moments from the club
                                    </h2>
                                    <p className="mt-3 text-lg text-dawn-ink/75">
                                        A glimpse of Harare Dawn in action — fellowship, service, and the values that
                                        guide every project.
                                    </p>
                                </div>
                                <a
                                    href={FACEBOOK_PHOTOS_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex shrink-0 items-center text-sm font-semibold text-dawn-blue underline decoration-dawn-gold/50 underline-offset-4 hover:decoration-dawn-gold"
                                >
                                    See all photos on Facebook
                                </a>
                            </div>

                            <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
                                {galleryPhotos.map((photo, index) => (
                                    <a
                                        key={photo.src}
                                        href={FACEBOOK_PHOTOS_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`reveal reveal-up group relative block overflow-hidden bg-dawn-navy ${
                                            index === 0
                                                ? 'h-72 md:col-span-2 md:row-span-2 md:h-[33rem]'
                                                : 'h-56 md:h-64'
                                        }`}
                                        data-reveal
                                        style={{ ['--reveal-delay' as string]: `${index * 120}ms` }}
                                    >
                                        <img
                                            src={photo.src}
                                            alt={photo.alt}
                                            loading="eager"
                                            className="block h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                        />
                                        <div className="pointer-events-none absolute inset-0 bg-dawn-navy/0 transition group-hover:bg-dawn-navy/20" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section id="about" className="scroll-mt-24 bg-dawn-cream px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
                            <div className="reveal reveal-left" data-reveal>
                                <p className="text-sm font-semibold tracking-[0.2em] text-dawn-blue uppercase">
                                    About the club
                                </p>
                                <h2 className="font-display title-line mt-3 text-3xl font-semibold text-dawn-navy sm:text-4xl">
                                    Actions that speak louder than words
                                </h2>
                                <p className="mt-5 text-lg leading-relaxed text-dawn-ink/80">
                                    Harare Dawn emerged from a pursuit to inspire and support the community — an
                                    organisation driven by progressive ideas, bold action, and a strong foundation of
                                    fellowship.
                                </p>
                                <p className="mt-4 text-lg leading-relaxed text-dawn-ink/80">
                                    As part of Rotary International’s global network, the club takes a holistic approach
                                    to some of Zimbabwe’s most pressing challenges: health, water, education, and human
                                    dignity.
                                </p>
                            </div>
                            <aside
                                className="reveal reveal-right flex flex-col justify-center border-l-2 border-dawn-gold pl-6 sm:pl-8"
                                data-reveal
                                style={{ ['--reveal-delay' as string]: '140ms' }}
                            >
                                <dl className="space-y-6">
                                    <div>
                                        <dt className="text-sm font-semibold tracking-wide text-dawn-blue uppercase">
                                            Founded
                                        </dt>
                                        <dd className="font-display mt-1 text-3xl font-semibold text-dawn-navy">
                                            2000
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm font-semibold tracking-wide text-dawn-blue uppercase">
                                            Home
                                        </dt>
                                        <dd className="font-display mt-1 text-3xl font-semibold text-dawn-navy">
                                            Harare, Zimbabwe
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm font-semibold tracking-wide text-dawn-blue uppercase">
                                            Network
                                        </dt>
                                        <dd className="font-display mt-1 text-3xl font-semibold text-dawn-navy">
                                            Rotary International
                                        </dd>
                                    </div>
                                </dl>
                            </aside>
                        </div>
                    </section>

                    <section id="focus" className="scroll-mt-24 bg-dawn-mist px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
                        <div className="mx-auto max-w-6xl">
                            <div className="reveal reveal-up max-w-2xl" data-reveal>
                                <p className="text-sm font-semibold tracking-[0.2em] text-dawn-blue uppercase">
                                    Focus areas
                                </p>
                                <h2 className="font-display title-line mt-3 text-3xl font-semibold text-dawn-navy sm:text-4xl">
                                    Where our energy goes
                                </h2>
                                <p className="mt-4 text-lg text-dawn-ink/75">
                                    Programming and community engagement sit at the centre of how Harare Dawn serves.
                                </p>
                            </div>
                            <div className="mt-12 grid gap-8 md:grid-cols-3">
                                {focusAreas.map((area, index) => (
                                    <div
                                        key={area.title}
                                        className="reveal reveal-up border-t border-dawn-gold/80 pt-6"
                                        data-reveal
                                        style={{ ['--reveal-delay' as string]: `${index * 130}ms` }}
                                    >
                                        <h3 className="font-display text-2xl font-semibold text-dawn-navy">
                                            {area.title}
                                        </h3>
                                        <p className="mt-3 leading-relaxed text-dawn-ink/75">{area.body}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section id="projects" className="scroll-mt-24 bg-dawn-cream px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                        <div className="mx-auto max-w-6xl">
                            <div className="reveal reveal-up max-w-2xl" data-reveal>
                                <p className="text-sm font-semibold tracking-[0.2em] text-dawn-blue uppercase">
                                    Featured projects
                                </p>
                                <h2 className="font-display title-line mt-3 text-3xl font-semibold text-dawn-navy sm:text-4xl">
                                    Service in motion
                                </h2>
                                <p className="mt-4 text-lg text-dawn-ink/75">
                                    A selection of community initiatives the club has championed and supported over the
                                    years.
                                </p>
                            </div>
                            <div className="mt-12 grid gap-6 sm:grid-cols-2">
                                {projects.map((project, index) => (
                                    <article
                                        key={project.title}
                                        className="reveal reveal-scale group border border-dawn-navy/10 bg-white/60 p-6 transition hover:border-dawn-blue/30 sm:p-8"
                                        data-reveal
                                        style={{ ['--reveal-delay' as string]: `${(index % 2) * 100 + Math.floor(index / 2) * 80}ms` }}
                                    >
                                        <span className="text-xs font-semibold tracking-[0.16em] text-dawn-gold uppercase">
                                            {project.tag}
                                        </span>
                                        <h3 className="font-display mt-3 text-2xl font-semibold text-dawn-navy transition group-hover:text-dawn-blue">
                                            {project.title}
                                        </h3>
                                        <p className="mt-3 leading-relaxed text-dawn-ink/75">{project.body}</p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    <section
                        id="community"
                        className="scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
                        style={{
                            background:
                                'linear-gradient(135deg, #0b1f3a 0%, #1d4f91 55%, #2a5f9e 100%)',
                        }}
                    >
                        <div className="mx-auto flex max-w-6xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                            <div className="reveal reveal-left max-w-2xl text-white" data-reveal>
                                <p className="text-sm font-semibold tracking-[0.2em] text-dawn-gold uppercase">
                                    Meeting & community
                                </p>
                                <h2 className="font-display title-line mt-3 text-3xl font-semibold sm:text-4xl">
                                    Fellowship that fuels service
                                </h2>
                                <p className="mt-4 text-lg leading-relaxed text-white/85">
                                    Rotary Club of Harare Dawn (Early Birds) holds breakfast meetings every Wednesday
                                    morning for project updates, networking, guest speakers, and social celebrations.
                                </p>
                                <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <dt className="text-xs font-semibold tracking-[0.16em] text-dawn-gold uppercase">
                                            When
                                        </dt>
                                        <dd className="mt-1 text-base text-white/90">Wednesdays at 06:45</dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-semibold tracking-[0.16em] text-dawn-gold uppercase">
                                            Where
                                        </dt>
                                        <dd className="mt-1 text-base text-white/90">
                                            Rotary Centre, 60 Colquhoun Street, Harare
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                            <a
                                href={FACEBOOK_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="reveal reveal-right inline-flex shrink-0 items-center self-start rounded-sm bg-dawn-gold px-5 py-3 text-sm font-semibold text-dawn-navy transition hover:bg-[#ffc14d] lg:self-auto"
                                data-reveal
                                style={{ ['--reveal-delay' as string]: '160ms' }}
                            >
                                Visit Facebook page
                            </a>
                        </div>
                    </section>

                    <section id="involve" className="scroll-mt-24 bg-dawn-mist px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                        <div className="mx-auto max-w-6xl">
                            <div className="reveal reveal-up max-w-2xl" data-reveal>
                                <p className="text-sm font-semibold tracking-[0.2em] text-dawn-blue uppercase">
                                    Get involved
                                </p>
                                <h2 className="font-display title-line mt-3 text-3xl font-semibold text-dawn-navy sm:text-4xl">
                                    Join the work
                                </h2>
                                <p className="mt-4 text-lg text-dawn-ink/75">
                                    Reach out to learn about membership, partnership, or supporting a project. Members
                                    can sign in from the header anytime.
                                </p>
                            </div>

                            <div className="mt-12 grid gap-8 lg:grid-cols-2">
                                <a
                                    href={FACEBOOK_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="reveal reveal-left group block border-2 border-dawn-blue bg-dawn-blue p-8 text-white transition hover:border-dawn-gold hover:bg-dawn-navy"
                                    data-reveal
                                >
                                    <p className="text-sm font-semibold tracking-[0.16em] text-dawn-gold uppercase">
                                        Primary
                                    </p>
                                    <h3 className="font-display mt-3 text-2xl font-semibold">Follow & message on Facebook</h3>
                                    <p className="mt-3 text-white/85">
                                        The fastest way to see what the club is doing and start a conversation.
                                    </p>
                                    <span className="mt-6 inline-block text-sm font-semibold text-dawn-gold underline decoration-dawn-gold/40 underline-offset-4 transition group-hover:decoration-dawn-gold">
                                        facebook.com/hararedawn2017
                                    </span>
                                </a>

                                <div
                                    className="reveal reveal-right border border-dawn-navy/15 bg-white/70 p-8"
                                    data-reveal
                                    style={{ ['--reveal-delay' as string]: '120ms' }}
                                >
                                    <p className="text-sm font-semibold tracking-[0.16em] text-dawn-blue uppercase">
                                        Contact
                                    </p>
                                    <h3 className="font-display mt-3 text-2xl font-semibold text-dawn-navy">
                                        Email & phone
                                    </h3>
                                    <dl className="mt-6 space-y-5">
                                        <div>
                                            <dt className="text-sm font-medium text-dawn-ink/55">Email</dt>
                                            <dd>
                                                <a
                                                    href={`mailto:${CONTACT_EMAIL}`}
                                                    className="text-lg font-semibold text-dawn-blue underline decoration-dawn-gold/50 underline-offset-4 hover:decoration-dawn-gold"
                                                >
                                                    {CONTACT_EMAIL}
                                                </a>
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-medium text-dawn-ink/55">Meetings</dt>
                                            <dd className="text-lg font-semibold text-dawn-navy">{MEETING_LINE}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-medium text-dawn-ink/55">Phone</dt>
                                            <dd className="text-lg font-semibold text-dawn-navy">{CONTACT_PHONE}</dd>
                                            <p className="mt-1 text-sm text-dawn-ink/50">
                                                Placeholder — replace with the club’s confirmed number.
                                            </p>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="bg-dawn-navy px-4 py-12 text-white sm:px-6 lg:px-8">
                    <div
                        className="reveal reveal-up mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between"
                        data-reveal
                    >
                        <div>
                            <img
                                src="/images/rotary-harare-dawn.png"
                                alt="Rotary Harare Dawn"
                                className="h-12 w-auto"
                            />
                            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
                                Rotary Club of Harare Dawn is part of Rotary International — a global network of
                                neighbours, friends, leaders, and problem-solvers.
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 sm:items-end">
                            <a
                                href={FACEBOOK_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-dawn-gold hover:underline"
                            >
                                Facebook
                            </a>
                            {!auth.user && (
                                <Link href={route('login')} className="text-sm text-white/70 hover:text-white">
                                    Member log in
                                </Link>
                            )}
                            <p className="text-xs text-white/45">
                                © {new Date().getFullYear()} Rotary Club of Harare Dawn
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

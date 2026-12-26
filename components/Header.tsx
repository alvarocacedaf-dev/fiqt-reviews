import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Icon } from '@/components/ui/Icon';
import { AssistantWidget } from '@/components/assistant/AssistantWidget';
import { SignOutButton } from '@/components/SignOutButton';
import { isSupabaseConfigured } from '@/lib/demo';

function UserIcon() {
  return <img src="/user-group-logo.png" alt="" className="hidden h-7 w-7 shrink-0 object-contain min-[375px]:block sm:h-8 sm:w-10" />;
}

function NavIcon({ type }: { type: 'academic' | 'verification' | 'verified' | 'logout' }) {
  if (type === 'academic') {
    return (
      <svg
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 10 12 5 2 10l10 5 10-5Z" />
        <path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5" />
        <path d="M22 10v5" />
      </svg>
    );
  }

  if (type === 'verification') {
    return (
      <svg
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3 19 6v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3Z" />
        <path d="m9 12 2 2 4-5" />
      </svg>
    );
  }

  if (type === 'verified') {
    return (
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        <path d="m9 10 2 2 4-4" />
      </svg>
    );
  }

  return (
    <svg
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
    </svg>
  );
}

function displayNameFromUniEmail(email?: string | null) {
  const localPart = email?.split('@')[0]?.trim().toLowerCase();
  if (!localPart) return 'USUARIO UNI';

  const [firstName, firstLastName] = localPart.split('.');
  if (firstName && firstLastName) {
    return `${firstName}.${firstLastName.charAt(0)}`.toUpperCase();
  }

  return localPart.replaceAll('.', ' ').toUpperCase();
}

function LoggedInLinks({
  signOut,
  isAdmin,
  variant = 'desktop',
}: {
  signOut: () => Promise<void>;
  isAdmin: boolean;
  variant?: 'desktop' | 'mobile';
}) {
  if (variant === 'mobile') {
    return (
      <div className="absolute right-4 top-[calc(100%+0.75rem)] z-50 w-64 rounded-3xl border border-white/15 bg-[#071a3d] p-3 text-sm font-bold text-white shadow-2xl">
        <a className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/ciclos">
          <NavIcon type="academic" />
          Ruta académica
        </a>
        <a className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/verificacion">
          <NavIcon type="verification" />
          Verificación
        </a>
        <a className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/cursos-verificados">
          <NavIcon type="verified" />
          Cursos verificados
        </a>
        <a className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/armar-horario">
          <Icon className="h-5 w-5" name="calendar" />
          Armar mi horario
        </a>
        <details>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 transition hover:bg-white/10 hover:text-gold [&::-webkit-details-marker]:hidden">
            <span>Planchas</span>
            <Icon className="h-4 w-4" name="chevron-down" />
          </summary>
          <div className="ml-4 border-l border-white/15 pl-3">
            <a className="block rounded-xl px-3 py-2.5 transition hover:bg-white/10 hover:text-gold" href="/planchas">
              Comunidad de planchas
            </a>
            <a className="block rounded-xl px-3 py-2.5 transition hover:bg-white/10 hover:text-gold" href="/mis-matches">
              Mis matches
            </a>
            <a className="block rounded-xl px-3 py-2.5 transition hover:bg-white/10 hover:text-gold" href="/planchas-administracion">
              Planchas de la Administración
            </a>
          </div>
        </details>
        {isAdmin && (
          <a className="flex items-center gap-3 rounded-2xl bg-gold px-4 py-3 font-black text-ink" href="/admin/verificaciones">
            Panel de administración
          </a>
        )}
        <form action={signOut}>
          <SignOutButton variant="mobile" />
        </form>
      </div>
    );
  }

  return (
    <>
      <a className="inline-flex items-center gap-2 transition hover:text-gold" href="/ciclos">
        <NavIcon type="academic" />
        Ruta académica
      </a>
      <a className="inline-flex items-center gap-2 transition hover:text-gold" href="/verificacion">
        <NavIcon type="verification" />
        Verificación
      </a>
      <a className="inline-flex items-center gap-2 transition hover:text-gold" href="/cursos-verificados">
        <NavIcon type="verified" />
        Cursos verificados
      </a>
      <a className="inline-flex items-center gap-2 transition hover:text-gold" href="/armar-horario">
        <Icon className="h-5 w-5" name="calendar" />
        Armar mi horario
      </a>
      <details className="group relative">
        <summary className="inline-flex cursor-pointer list-none items-center gap-2 transition hover:text-gold [&::-webkit-details-marker]:hidden">
          Planchas
          <Icon className="h-4 w-4 transition group-open:rotate-180" name="chevron-down" />
        </summary>
        <div className="absolute left-1/2 top-[calc(100%+0.75rem)] z-50 min-w-44 -translate-x-1/2 overflow-hidden rounded-2xl border border-white/15 bg-[#071a3d] p-2 text-sm font-bold text-white shadow-2xl">
          <a className="block rounded-xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/planchas">
            Comunidad de planchas
          </a>
          <a className="block rounded-xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/mis-matches">
            Mis matches
          </a>
          <a className="block rounded-xl px-4 py-3 transition hover:bg-white/10 hover:text-gold" href="/planchas-administracion">
            Planchas de la Administración
          </a>
        </div>
      </details>
      {isAdmin && (
        <a className="rounded-xl bg-gold px-3 py-2 font-black text-ink transition hover:bg-yellow-300" href="/admin/verificaciones">
          Administrar
        </a>
      )}
      <form action={signOut}>
        <SignOutButton />
      </form>
    </>
  );
}

export async function Header() {
  let userName = '';
  let accountId: string | undefined;
  let isAdmin = false;

  if (isSupabaseConfigured) {
    const db = await createClient();
    const { data } = await db.auth.getUser();
    const user = data.user;
    accountId = user?.id;

    if (user) {
      const email = user.email?.toLowerCase();

if (email === 'alvaro.caceda.f@uni.pe') {
  userName = 'JEFE';
} else if (email === 'jenifer.chaponan.o@uni.pe') {
  userName = 'Mechita';
} else {
  userName = displayNameFromUniEmail(user.email);
}
      const { data: profile } = await db.from('profiles').select('role').eq('id', user.id).single();
      isAdmin = profile?.role === 'admin' || profile?.role === 'owner';
    }
  }

  const isLoggedIn = Boolean(accountId);
  async function signOut() {
    'use server';

    const db = await createClient();
    await db.auth.signOut();
    redirect('/');
  }

  return (
    <>
    <header className="relative z-50 border-b border-white/15 bg-[#071a3d]/70 text-white backdrop-blur">
      <nav className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-4 sm:gap-3 sm:px-6 xl:max-w-7xl">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4 xl:shrink-0">
          {isLoggedIn ? (
            <div className="shrink-0 text-center font-black leading-none tracking-tight">
              <span className="block text-base text-white">FIQT</span>
              <span className="mt-1 block text-[11px] text-gold sm:text-sm">
                Reviews<span className="text-white">/</span>Planchas
              </span>
            </div>
          ) : (
            <div className="shrink-0 text-lg font-black tracking-tight">
              FIQT <span className="text-gold">Reviews<span className="text-white">/</span>Planchas</span>
            </div>
          )}

          <img
            alt="AIChE UNI Student Chapter"
            className="h-8 w-14 shrink-0 rounded-md object-contain min-[375px]:w-16 min-[420px]:w-20 sm:h-10 sm:w-28"
            src="/aiche-uni-student-chapter-transparent.png"
          />

          {isLoggedIn && (
            <a
              href="/mi-ciclo"
              aria-label={`${userName} · Mi ciclo`}
              title="Mi ciclo"
              className="flex min-h-11 min-w-0 items-center gap-1 rounded-full border border-gold/70 bg-white/10 px-2 py-1.5 transition hover:bg-white/20 focus-visible:outline-gold sm:gap-2 sm:px-3"
            >
              <UserIcon />
              <span className="max-w-24 truncate text-xs font-bold sm:text-sm">{userName}</span>
              <Icon className="hidden h-3.5 w-3.5 shrink-0 text-gold min-[375px]:block" name="chevron-down" />
            </a>
          )}
        </div>

        {isLoggedIn && (
          <div className="hidden items-center gap-4 text-sm font-semibold xl:flex">
            <LoggedInLinks signOut={signOut} isAdmin={isAdmin} />
          </div>
        )}

        {isLoggedIn && (
          <div className="xl:hidden">
            <details className="group">
              <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-xl border border-white/15 bg-white text-ink shadow-lg transition hover:bg-gold [&::-webkit-details-marker]:hidden">
                <span className="sr-only">Abrir menú</span>
                <span className="flex flex-col gap-1.5">
                  <span className="block h-0.5 w-5 rounded-full bg-current" />
                  <span className="block h-0.5 w-5 rounded-full bg-current" />
                  <span className="block h-0.5 w-5 rounded-full bg-current" />
                </span>
              </summary>
              <LoggedInLinks signOut={signOut} isAdmin={isAdmin} variant="mobile" />
            </details>
          </div>
        )}
      </nav>
    </header>
    {accountId && <AssistantWidget key={accountId} />}
    </>
  );
}

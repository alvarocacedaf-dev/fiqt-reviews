'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';

const AssistantChat = dynamic(() => import('./AssistantChat'), {
  loading: () => <div role="status" className="surface-card p-4 text-sm text-ink">Abriendo el asistente…</div>,
});

export function AssistantWidget() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin') || pathname.startsWith('/mis-matches')) return null;
  return <Launcher key={pathname} />;
}

function Launcher() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  }
  return <aside aria-label="Ayuda de FIQT" className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[55] text-ink sm:right-6">
    {open ? <AssistantChat close={close} /> : (
      <button ref={button} type="button" onClick={() => setOpen(true)} aria-label="Abrir RIGOBERTO, asistente de FIQT"
        className="flex h-12 items-center gap-2 rounded-full border border-white/30 bg-royal px-3 text-sm font-bold text-white shadow-lg shadow-black/25 transition hover:bg-ink sm:px-4">
        <Icon name="cat" className="h-8 w-8" /><span className="hidden sm:inline">RIGOBERTO</span>
      </button>
    )}
  </aside>;
}

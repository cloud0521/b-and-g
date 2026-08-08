import { AlertTriangle, CheckCircle2, Download, ExternalLink, Search, Trash2, Users, X, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

const formatGuestName = (name) => name
  .trim()
  .toLocaleLowerCase()
  .replace(/(^|[\s'-])\p{L}/gu, (letter) => letter.toLocaleUpperCase());

const escapeCsvCell = (value) => {
  let text = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export default function RSVPDashboard({ rows, weddingName, onClose, onManageDuplicate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [responseFilter, setResponseFilter] = useState('all');
  const [browserHelp, setBrowserHelp] = useState('');
  const isMessengerBrowser = useMemo(() => /FBAN|FBAV|Messenger/i.test(navigator.userAgent), []);
  const filteredRows = useMemo(
    () => rows.filter((row) => {
      const matchesSearch = row.full_name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      const matchesResponse = responseFilter === 'all'
        || (responseFilter === 'accepted' && row.attendance === 'yes')
        || (responseFilter === 'declined' && row.attendance === 'no')
        || (responseFilter === 'duplicates' && row.possible_duplicate);
      return matchesSearch && matchesResponse;
    }),
    [rows, searchQuery, responseFilter],
  );
  const acceptedResponses = useMemo(() => rows.filter((row) => row.attendance === 'yes').length, [rows]);
  const declinedResponses = useMemo(() => rows.filter((row) => row.attendance === 'no').length, [rows]);
  const duplicateResponses = useMemo(() => rows.filter((row) => row.possible_duplicate).length, [rows]);
  const responseCards = [
    { id: 'all', label: 'All responses', value: rows.length, icon: Users },
    { id: 'accepted', label: 'Accepted', value: acceptedResponses, icon: CheckCircle2 },
    { id: 'declined', label: 'Declined', value: declinedResponses, icon: XCircle },
    { id: 'duplicates', label: 'Duplicates', value: duplicateResponses, icon: AlertTriangle },
  ];

  const downloadCsv = () => {
    const headers = ['Guest name', 'Attendance', 'Guest count', 'Wishes for the couple', 'Submitted at', 'Possible duplicate'];
    const records = rows.map((row) => [formatGuestName(row.full_name), row.attendance === 'yes' ? 'Accepted' : 'Declined', row.guest_count, row.message || '', row.created_at || '', row.possible_duplicate ? 'Yes' : 'No']);
    const csv = `\uFEFF${[headers, ...records].map((record) => record.map(escapeCsvCell).join(',')).join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${weddingName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-rsvp-responses.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  const openInSystemBrowser = () => {
    const currentUrl = new URL(window.location.href);
    if (/Android/i.test(navigator.userAgent)) {
      window.location.href = `intent://${currentUrl.host}${currentUrl.pathname}${currentUrl.search}#Intent;scheme=${currentUrl.protocol.replace(':', '')};package=com.android.chrome;end`;
      return;
    }
    setBrowserHelp('On iPhone, tap the ••• menu in Messenger, then choose Open in Browser or Open in Safari. Apple does not allow websites to launch Safari directly.');
  };

  return (
    <section role="dialog" aria-modal="true" aria-labelledby="rsvp-dashboard-title" className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--color-background-alt)] text-[var(--color-text)]">
      <div className="mx-auto min-h-[100svh] max-w-5xl px-5 py-6 md:px-10 md:py-10">
        <header className="flex items-start justify-between gap-5 border-b border-[#C8A96A]/35 pb-6">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.34em] text-[var(--color-secondary)]">Private invitation dashboard</p>
            <h1 id="rsvp-dashboard-title" className="m-0 mt-2 font-serif text-3xl font-light md:text-5xl">Guest RSVPs</h1>
            <p className="mt-2 font-serif text-sm italic text-[var(--color-text-muted)]">{weddingName}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-[#C8A96A]/45 p-2 text-[var(--color-text)]" aria-label="Close dashboard"><X className="h-5 w-5" /></button>
        </header>

        <main className="mt-8 space-y-6">
          {isMessengerBrowser && <div className="rounded-2xl border border-[#C8A96A]/45 bg-[var(--color-surface)]/70 p-4"><p className="font-serif text-lg text-[var(--color-accent)]">Downloads work best in your browser.</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Open this dashboard in Chrome or Safari, sign in again, then download the CSV.</p><button type="button" onClick={openInSystemBrowser} className="mt-3 flex items-center gap-2 rounded-full bg-[var(--color-secondary)] px-4 py-2.5 font-sans text-[9px] uppercase tracking-[0.16em] text-[var(--color-surface-alt)]"><ExternalLink className="h-4 w-4" aria-hidden="true" />Open in browser</button>{browserHelp && <p className="mt-3 rounded-xl bg-[var(--color-surface-alt)]/60 p-3 text-sm leading-relaxed text-[var(--color-text)]">{browserHelp}</p>}</div>}
          <div className="grid grid-cols-4 gap-1.5 md:gap-3">
            {responseCards.map(({ id, label, value, icon: Icon }) => {
              const isActive = responseFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setResponseFilter(id)}
                  aria-pressed={isActive}
                  className={`min-w-0 rounded-xl border p-2.5 text-left transition-all md:rounded-2xl md:p-4 ${isActive ? 'border-[#E2C889] bg-[var(--color-surface-active)] shadow-[var(--effect-shadow)] ring-1 ring-[#C8A96A]/30' : 'border-[#C8A96A]/30 bg-[var(--color-surface)]/55 hover:border-[#C8A96A]/60 hover:bg-[var(--color-surface-hover)]/70'}`}
                >
                  <Icon className={`h-3.5 w-3.5 md:h-5 md:w-5 ${isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-secondary)]'}`} aria-hidden="true" />
                  <p className="mt-2.5 font-serif text-2xl font-light md:mt-4 md:text-4xl">{value}</p>
                  <p className="mt-0.5 truncate font-sans text-[7px] uppercase tracking-[0.1em] text-[var(--color-text-muted)] md:mt-1 md:text-[9px] md:tracking-[0.18em]">{label}</p>
                </button>
              );
            })}
          </div>

          <article className="rounded-3xl border border-[#C8A96A]/40 bg-[var(--color-surface)]/60 p-5 md:p-7">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-[#C8A96A]/35 bg-[var(--color-surface-alt)]/80 px-4 py-3">
                <Search className="h-5 w-5 shrink-0 text-[var(--color-secondary)]" />
                <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search guest name" className="min-w-0 flex-1 bg-transparent font-serif text-lg text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)]/45" />
              </label>
              <button type="button" onClick={downloadCsv} disabled={!rows.length} className="flex items-center justify-center gap-2 rounded-2xl border border-[#C8A96A]/55 bg-[var(--color-secondary)] px-4 py-3 font-sans text-[9px] uppercase tracking-[0.16em] text-[var(--color-surface-alt)] transition-colors hover:bg-[var(--color-highlight)] disabled:cursor-not-allowed disabled:opacity-45">
                <Download className="h-4 w-4" aria-hidden="true" />
                Download CSV
              </button>
            </div>
            <ul className="mt-5 divide-y divide-[#C8A96A]/20">
              {filteredRows.map((row) => (
                <li key={row.id} className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-serif text-xl text-[var(--color-text)]">{formatGuestName(row.full_name)}</span>
                    <span className="shrink-0 pt-1 font-sans text-[9px] uppercase tracking-[0.16em] text-[var(--color-secondary)]">{row.attendance === 'yes' ? `Attending · ${row.guest_count}` : 'Declined'}</span>
                  </div>
                  <p className="mt-2 font-sans text-[8px] uppercase tracking-[0.18em] text-[var(--color-secondary)]/75">Wishes for the couple</p>
                  <p className={`mt-1 max-w-3xl font-serif text-sm leading-relaxed ${row.message ? 'text-[var(--color-text-soft)]' : 'italic text-[var(--color-text-muted)]/50'}`}>{row.message || 'No message shared.'}</p>
                  {row.possible_duplicate && (
                    <div className="mt-3 flex flex-col gap-3 rounded-xl border border-[#E2C889]/35 bg-[var(--color-surface-alt)]/55 p-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="flex items-center gap-2 font-sans text-[9px] uppercase tracking-[0.14em] text-[var(--color-accent)]"><AlertTriangle className="h-4 w-4" aria-hidden="true" />Possible duplicate name</p>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => onManageDuplicate(row.id, 'keep')} className="flex-1 rounded-full bg-[var(--color-secondary)] px-3 py-2 font-sans text-[8px] uppercase tracking-[0.12em] text-[var(--color-surface-alt)] sm:flex-none">Keep this one</button>
                        <button type="button" onClick={() => onManageDuplicate(row.id, 'remove')} className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C8A96A]/45 px-3 py-2 font-sans text-[8px] uppercase tracking-[0.12em] text-[var(--color-text)] sm:flex-none"><Trash2 className="h-3 w-3" aria-hidden="true" />Remove</button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
              {!filteredRows.length && <li className="py-8 text-center font-serif italic text-[var(--color-text-muted)]">No {responseFilter === 'all' ? '' : `${responseFilter} `}responses found.</li>}
            </ul>
          </article>
        </main>
      </div>
    </section>
  );
}

// The signed-in frame: who you are, whether the live line is up, and a way out.

import { useEffect, useState } from 'react'
import { health } from './api'
import { useAuth } from './auth'

const LIVE_LABEL = {
  connecting: ['Connecting…', 'bg-amber-400 animate-pulse'],
  live: ['Live', 'bg-emerald-500'],
  reconnecting: ['Reconnecting…', 'bg-amber-400 animate-pulse'],
  refused: ['Not live', 'bg-red-500'],
}

function LivePill({ status, backend, updatedAt, onRefresh }) {
  const [label, dot] = LIVE_LABEL[status] || LIVE_LABEL.connecting
  const time = updatedAt ? new Date(updatedAt).toLocaleTimeString() : null
  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs shadow-sm">
      <span className={`inline-block h-2 w-2 rounded-full ${dot}`} />
      <span className="font-semibold text-slate-700">{label}</span>
      {backend && (
        <span
          className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-600"
          title={
            backend === 'redis'
              ? 'Redis pub/sub: updates cross every backend container.'
              : 'In-process fan-out: Redis is unavailable, so updates reach this container only.'
          }
        >
          {backend}
        </span>
      )}
      {time && <span className="hidden sm:inline text-slate-400">· {time}</span>}
      <button
        onClick={onRefresh}
        title="Ask the server to resend the numbers"
        className="ml-0.5 rounded-full p-0.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900"
        aria-label="Refresh dashboard"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
          <path
            fillRule="evenodd"
            d="M15.312 11.424a5.5 5.5 0 01-9.201 2.466l-.312-.311h2.433a.75.75 0 000-1.5H3.989a.75.75 0 00-.75.75v4.242a.75.75 0 001.5 0v-2.43l.31.31a7 7 0 0011.712-3.138.75.75 0 00-1.449-.39zm1.23-3.723a.75.75 0 00.219-.53V2.929a.75.75 0 00-1.5 0V5.36l-.31-.31A7 7 0 003.239 8.188a.75.75 0 101.448.389A5.5 5.5 0 0113.89 6.11l.311.31h-2.432a.75.75 0 000 1.5h4.243a.75.75 0 00.53-.219z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  )
}

function getInitials(name) {
  if (!name) return 'U'
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

export default function Shell({ view, setView, live, children }) {
  const { user, signOut } = useAuth()
  const [sys, setSys] = useState(null)

  useEffect(() => {
    health()
      .then(setSys)
      .catch(() => setSys(null))
  }, [])

  const scope = user.site_scoped
    ? `Site ${user.site_id ?? '—'} only`
    : 'All participating sites'

  const navItems = [
    ['dashboard', 'Dashboard'],
    ...((user.role !== 'admin' && (user.role === 'coordinator' || user.permissions?.includes('subject:write')))
      ? [
          ['screen_participant', 'Screen New Participant'],
        ]
      : []),
    ...((user.role !== 'admin' && (user.role === 'coordinator' || user.role === 'principal_investigator' || user.role === 'institution_admin' || user.permissions?.includes('subject:read')))
      ? [
          ['view_participants', 'View Participants'],
        ]
      : []),
    ...(user.role === 'admin'
      ? [
          ['infrastructure', 'Clinical Infrastructure & Actions'],
          ['create_account', '+ Create New Account'],
        ]
      : []),
  ]

  return (
    <div className="min-h-full bg-slate-50/80 text-slate-900 font-sans">
      {/* Top Ministry / Institutional Header Bar */}
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-aiia-700 via-aiia-500 to-emerald-500" />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-aiia-600 text-white shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M12 3c-2.5 3.2-4 6-4 9a4 4 0 0 0 8 0c0-3-1.5-5.8-4-9Z" />
                <path d="M12 12v9" />
                <path d="M5 12c0 4 3 7 7 7s7-3 7-7" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold tracking-widest uppercase text-aiia-700">
                Government of India &middot; Ministry of Ayush
              </div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mt-0.5">
                Staff Portal &mdash; AIIA Clinical Gateway
              </h1>
              <div className="text-xs text-slate-500 mt-0.5 truncate">
                All India Institute of Ayurveda &middot; Clinical Trials Management System &middot; National Ayush Network
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-aiia-100 text-xs font-bold text-aiia-700">
                {getInitials(user.full_name)}
              </div>
              <div className="text-left text-xs">
                <div className="font-semibold text-slate-900 leading-tight">{user.full_name}</div>
                <div className="text-slate-500 text-[11px] leading-tight mt-0.5">
                  {user.role_label} &middot; <span className="font-medium text-slate-700">{scope}</span>
                </div>
              </div>
            </div>
            <LivePill
              status={live.status}
              backend={live.dashboard?.live?.backend}
              updatedAt={live.updatedAt}
              onRefresh={live.refresh}
            />
          </div>
        </div>

        {/* Horizontal Main Navigation Bar */}
        <div className="border-t border-slate-200 bg-slate-900 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-6">
            <nav className="flex flex-wrap gap-1 py-1">
              {navItems.map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold tracking-wide transition ${
                    view === key
                      ? 'bg-aiia-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
            <div className="py-1.5">
              <button
                onClick={signOut}
                className="rounded-md border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-700 hover:text-white"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">{children}</main>

      <footer className="mx-auto max-w-6xl px-6 pb-8 text-center text-xs text-slate-400">
        {live.dashboard?.data_notice || 'All data is synthetic. No real patient data.'}
        {sys && (
          <>
            {' · '}
            {sys.schema.tables} tables · rev {sys.schema.migration_revision ?? '–'} ·{' '}
            {sys.environment}
          </>
        )}
        {' · '}
        <a
          className="underline hover:text-slate-600"
          href="http://localhost:8000/docs"
          target="_blank"
          rel="noreferrer"
        >
          API docs
        </a>
      </footer>
    </div>
  )
}

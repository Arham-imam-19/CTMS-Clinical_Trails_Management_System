// The login screen, with the five demo personas one click away.
//
// The persona list comes from /api/auth/demo-users, which only answers in
// development - printing credentials from an API would be indefensible anywhere
// else. Every account is synthetic; there is no real person and no real password
// anywhere in this system.

import { useEffect, useState } from 'react'
import { demoUsers, health } from './api'
import { useAuth } from './auth'

const ROLE_BLURB = {
  admin: 'Primary Admin: manages institutions & system oversight',
  institution_admin: 'manages hospital site, researchers & patient inquiries',
  principal_investigator: 'Lead Researcher: runs clinical trial at the site',
  coordinator: 'books visits, enters data & coordinates care',
  monitor: 'Independent auditor: performs Source Data Verification (SDV)',
  sponsor: 'funds the trial and watches progress across all sites',
  ethics_committee: 'reviews safety events and protocol deviations',
  pharmacovigilance: 'codes adverse events and tracks NDCT timelines',
  regulator: 'inspects CTRI registration and the audit trail',
  dsmb: 'reviews aggregate safety data to halt or modify trials',
}

const ROLE_BADGE = {
  admin: 'bg-purple-50 text-purple-700 border-purple-200',
  institution_admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  principal_investigator: 'bg-aiia-50 text-aiia-700 border-aiia-200',
  coordinator: 'bg-sky-50 text-sky-700 border-sky-200',
  monitor: 'bg-amber-50 text-amber-700 border-amber-200',
  sponsor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ethics_committee: 'bg-rose-50 text-rose-700 border-rose-200',
  pharmacovigilance: 'bg-orange-50 text-orange-700 border-orange-200',
  regulator: 'bg-slate-100 text-slate-700 border-slate-300',
  dsmb: 'bg-teal-50 text-teal-700 border-teal-200',
}

function GatewayEmblem() {
  return (
    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-aiia-600 text-white shadow-sm ring-4 ring-aiia-50">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path d="M12 3c-2.5 3.2-4 6-4 9a4 4 0 0 0 8 0c0-3-1.5-5.8-4-9Z" />
        <path d="M12 12v9" />
        <path d="M5 12c0 4 3 7 7 7s7-3 7-7" />
      </svg>
    </div>
  )
}

export default function Login() {
  const { signIn, state } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('AIIA@2026!')
  const [showPassword, setShowPassword] = useState(false)
  const [demo, setDemo] = useState(null)
  const [status, setStatus] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [personaSearch, setPersonaSearch] = useState('')

  useEffect(() => {
    demoUsers()
      .then((data) => {
        setDemo(data)
        if (data.users.length) {
          // Pre-fill the investigator: the first persona of the walkthrough.
          setEmail(data.users[0].email)
          setPassword(data.password || 'AIIA@2026!')
        }
      })
      .catch(() => setDemo(null))
    health()
      .then(setStatus)
      .catch(() => setStatus(null))
  }, [])

  // The persona buttons pass their credentials in explicitly. Calling
  // setPassword() and then reading `password` in the same handler would send the
  // *previous* password - React state updates do not apply until the next render.
  async function submit(event, asEmail = email, asPassword = password) {
    event?.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signIn(asEmail, asPassword)
    } catch (err) {
      setError(err.detail || err.message)
    } finally {
      setBusy(false)
    }
  }

  const seeded = status?.schema?.tables > 0
  const hasDemo = demo?.users?.length > 0

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 via-slate-50 to-aiia-50/40 px-4 py-10 sm:px-6">
      <div className={`mx-auto w-full ${hasDemo ? 'max-w-4xl' : 'max-w-md'}`}>
        <div className="mb-8 text-center">
          <GatewayEmblem />
          <div className="text-[11px] font-semibold uppercase tracking-widest text-aiia-700">
            Government of India &middot; Ministry of Ayush
          </div>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Staff Portal &mdash; AIIA Clinical Gateway
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            All India Institute of Ayurveda &middot; Clinical Trials Management System
          </p>
        </div>

        <div className={hasDemo ? 'grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start' : ''}>
          <form
            onSubmit={submit}
            className={`rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm ${
              hasDemo ? 'md:col-span-5' : ''
            }`}
          >
            <div className="mb-5 border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Sign in to your workspace</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Role-scoped access with 21 CFR Part 11 audit logging
              </p>
            </div>

            <label className="block text-xs font-medium text-slate-700" htmlFor="email">
              Institutional Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@aiia.gov.in"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-sm text-slate-800 outline-none transition focus:border-aiia-500 focus:bg-white focus:ring-2 focus:ring-aiia-500/15"
            />

            <label
              className="mt-4 block text-xs font-medium text-slate-700"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-3 pr-14 font-mono text-sm text-slate-800 outline-none transition focus:border-aiia-500 focus:bg-white focus:ring-2 focus:ring-aiia-500/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-2 flex items-center px-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <button
              type="submit"
              disabled={busy || state === 'checking'}
              className="mt-5 w-full rounded-lg bg-aiia-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-aiia-700 focus:outline-none focus:ring-2 focus:ring-aiia-500 focus:ring-offset-2 disabled:bg-slate-300"
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>

            {state === 'expired' && !error && (
              <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Your session ended. Sign in again.
              </p>
            )}

            {error && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
              <span>{status?.environment ? `Env: ${status.environment}` : 'Gateway ready'}</span>
              {seeded && <span>{status.schema.tables} tables online</span>}
            </div>
          </form>

          {hasDemo && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm md:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Demo Personas ({demo.users.length} Registered Accounts)
                </h2>
                <span className="rounded-full bg-aiia-50 px-2 py-0.5 font-mono text-[11px] font-medium text-aiia-700">
                  1-click login
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{demo.note}</p>

              {demo.users.length > 5 && (
                <div className="mt-3">
                  <input
                    type="text"
                    placeholder="Filter accounts by name, email, role, or organization..."
                    value={personaSearch}
                    onChange={(e) => setPersonaSearch(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs text-slate-700 outline-none transition focus:border-aiia-500 focus:bg-white focus:ring-2 focus:ring-aiia-500/15"
                  />
                </div>
              )}

              <ul className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pr-1">
                {demo.users
                  .filter((u) => {
                    if (!personaSearch) return true
                    const q = personaSearch.toLowerCase()
                    return (
                      u.email.toLowerCase().includes(q) ||
                      (u.full_name && u.full_name.toLowerCase().includes(q)) ||
                      (u.role_label && u.role_label.toLowerCase().includes(q)) ||
                      (u.organization && u.organization.toLowerCase().includes(q))
                    )
                  })
                  .map((user) => (
                    <li key={user.email}>
                      <button
                        type="button"
                        onClick={(e) => {
                          const pwd = demo?.password || 'AIIA@2026!'
                          setEmail(user.email)
                          setPassword(pwd)
                          submit(e, user.email, pwd)
                        }}
                        disabled={busy}
                        title={ROLE_BLURB[user.role] || ''}
                        className="group w-full rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-left transition hover:border-aiia-500 hover:bg-aiia-50/60 disabled:opacity-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-800 group-hover:text-aiia-700">
                            {user.full_name || (user.role === 'monitor' ? 'Monitor' : user.role_label)}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              ROLE_BADGE[user.role] || 'border-slate-200 bg-slate-100 text-slate-600'
                            }`}
                          >
                            {user.role_label || user.role}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <div className="font-mono text-xs text-slate-500">
                            {user.email}
                          </div>
                          {user.organization && (
                            <div className="max-w-[160px] truncate text-[11px] text-slate-400">
                              {user.organization}
                            </div>
                          )}
                        </div>
                      </button>
                    </li>
                  ))}
              </ul>
              <p className="mt-3 border-t border-slate-100 pt-2.5 font-mono text-xs text-slate-400">
                default password: {demo.password}
              </p>
            </div>
          )}
        </div>

        {status && !seeded && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
            The database has no tables yet. Bring the stack up, then load the synthetic
            trial:
            <code className="mt-1 block font-mono">
              docker compose exec backend python scripts/seed.py
            </code>
          </p>
        )}

        {!demo && status && seeded && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
            No demo accounts found. Give the seeded users their passwords:
            <code className="mt-1 block font-mono">
              docker compose exec backend python scripts/seed.py --passwords
            </code>
          </p>
        )}

        <p className="mt-8 text-center text-xs text-slate-400">
          All data in this system is synthetic. No real patient data.
        </p>
      </div>
    </div>
  )
}

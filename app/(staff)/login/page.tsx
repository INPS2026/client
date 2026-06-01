'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStaffAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Leaf, Eye, EyeOff, AlertCircle } from 'lucide-react'
import Link from 'next/link'

const DEMO_ACCOUNTS = [
  { role: 'Head Teacher',    email: 'adaeze.okafor@greenleaf.edu',  password: 'head123' },
  { role: 'Administrator',   email: 'emeka.nwosu@greenleaf.edu',    password: 'admin123' },
  { role: 'Class Teacher',   email: 'ngozi.eze@greenleaf.edu',      password: 'class123' },
  { role: 'Bursary',         email: 'chioma.otu@greenleaf.edu',     password: 'bursary123' },
  { role: 'Storekeeper',     email: 'sunday.aleke@greenleaf.edu',   password: 'store123' },
]

export default function LoginPage() {
  const { login } = useStaffAuth()
  const router = useRouter()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    const ok = login(email, password)
    setLoading(false)
    if (ok) {
      router.push('/dashboard')
    } else {
      setError('Invalid email or password. Please try again.')
    }
  }

  async function fillDemo(email: string, password: string) {
    setEmail(email)
    setPassword(password)
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 500))
    const ok = login(email, password)
    setLoading(false)
    if (ok) {
      router.push('/dashboard')
    } else {
      setError('Demo login failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-sidebar flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[420px] flex-col justify-between p-12 bg-sidebar border-r border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sidebar-accent-foreground font-bold text-lg leading-tight">Greenleaf</p>
            <p className="text-sidebar-foreground text-xs">School Management System</p>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-sidebar-accent-foreground leading-snug text-balance mb-4">
            Nurturing minds,<br />building futures.
          </h1>
          <p className="text-sidebar-foreground text-sm leading-relaxed text-pretty">
            A unified platform for every role — from the head teacher&apos;s office to the storeroom. Manage students, track attendance, and communicate with parents all in one place.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs text-sidebar-foreground font-medium uppercase tracking-wider mb-1">Demo accounts</p>
          {DEMO_ACCOUNTS.map(a => (
            <button
              key={a.email}
              onClick={() => fillDemo(a.email, a.password)}
              className="text-left px-3 py-2 rounded-lg bg-sidebar-accent hover:bg-sidebar-accent/70 transition-colors"
            >
              <p className="text-xs font-semibold text-sidebar-accent-foreground">{a.role}</p>
              <p className="text-xs text-sidebar-foreground">{a.email}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-bold text-foreground text-lg leading-tight">Greenleaf School</p>
            <p className="text-muted-foreground text-xs">Management System</p>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground text-balance">Staff Sign In</h2>
            <p className="text-muted-foreground text-sm mt-1">Enter your credentials to access the dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.name@greenleaf.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-11"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Parent?{' '}
            <Link href="/parent/login" className="text-primary font-medium hover:underline">
              Access the Parent Portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

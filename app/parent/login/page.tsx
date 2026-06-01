'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useParentAuth } from '@/lib/parent-auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Leaf, Eye, EyeOff, AlertCircle } from 'lucide-react'
import Link from 'next/link'

const DEMO_PARENTS = [
  { name: 'Mr. Emeka Obi (Parent of Adanna)',      email: 'parent1@mail.com',    password: 'parent123' },
  { name: 'Mr. Femi Lawal (Parent of Simi)',        email: 'femi.lawal@mail.com', password: 'parent456' },
  { name: 'Mr. Tunde Ade (Parent of Toluwalope)',   email: 'tunde.ade@mail.com',  password: 'parent789' },
]

export default function ParentLoginPage() {
  const { login } = useParentAuth()
  const router    = useRouter()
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
      router.push('/parent/dashboard')
    } else {
      setError('Invalid email or password. Please check your details.')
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
      router.push('/parent/dashboard')
    } else {
      setError('Demo login failed. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-sidebar flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[420px] flex-col justify-between p-12 bg-sidebar border-r border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sidebar-accent-foreground font-bold text-lg leading-tight">Greenleaf</p>
            <p className="text-sidebar-foreground text-xs">Parent Portal</p>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-sidebar-accent-foreground leading-snug text-balance mb-4">
            Stay close to your child&apos;s education.
          </h1>
          <p className="text-sidebar-foreground text-sm leading-relaxed text-pretty">
            View your child&apos;s attendance, academic results, fee balances, and school announcements — all in one secure portal.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs text-sidebar-foreground font-medium uppercase tracking-wider mb-1">Demo accounts</p>
          {DEMO_PARENTS.map(p => (
            <button
              key={p.email}
              onClick={() => fillDemo(p.email, p.password)}
              className="text-left px-3 py-2 rounded-lg bg-sidebar-accent hover:bg-sidebar-accent/70 transition-colors"
            >
              <p className="text-xs font-semibold text-sidebar-accent-foreground">{p.name}</p>
              <p className="text-xs text-sidebar-foreground">{p.email}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-bold text-foreground text-lg leading-tight">Greenleaf School</p>
            <p className="text-muted-foreground text-xs">Parent Portal</p>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground text-balance">Parent Sign In</h2>
            <p className="text-muted-foreground text-sm mt-1">Sign in with the credentials provided by the school</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@mail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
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
            Staff member?{' '}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Go to Staff Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

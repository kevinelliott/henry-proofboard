'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) { setError(error.message); setLoading(false); return }
      setError('Check your email for a confirmation link!')
      setLoading(false)
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) { setError(error.message); setLoading(false); return }
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center text-white font-bold text-sm">P</div>
          <span className="font-bold text-xl">ProofBoard</span>
        </Link>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-8">
          <h1 className="text-2xl font-bold mb-6 text-center">{isSignUp ? 'Create Account' : 'Sign In'}</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
            </div>
            {error && <p className={`text-sm ${error.includes('Check') ? 'text-green-400' : 'text-red-400'}`}>{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full py-2 rounded-lg gradient-accent text-white font-medium disabled:opacity-50">
              {loading ? '...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-400 mt-4">
            {isSignUp ? 'Have an account?' : "Don't have an account?"}
            <button onClick={() => { setIsSignUp(!isSignUp); setError('') }} className="text-violet-400 ml-1 hover:underline">
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

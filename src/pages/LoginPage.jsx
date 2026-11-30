import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useStore } from '../store/useStore'
import { Loader2, Info, CheckCircle2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [needsVerification, setNeedsVerification] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [isResending, setIsResending] = useState(false)
  const user = useStore((state) => state.user)
  const setUser = useStore((state) => state.setUser)
  const navigate = useNavigate()
  const location = useLocation()
  const signupSuccess = location.state?.signupSuccess

  useEffect(() => {
    if (user) {
      navigate('/')
    }
  }, [user, navigate])

  const handleResendVerification = async () => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) return
    setIsResending(true)
    setResendMessage('')
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })
      if (resendError) throw resendError
      setResendMessage('Verification email sent! Please check your inbox and spam folder.')
    } catch (err) {
      setError(err?.message || 'Could not resend verification email. Please wait a minute and try again.')
    } finally {
      setIsResending(false)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!isSupabaseConfigured) {
      setError('Authentication service is not configured. Please check your Supabase environment variables.')
      return
    }

    setIsLoading(true)
    setError('')
    setNeedsVerification(false)
    setResendMessage('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      if (error) {
        // Distinguish between unverified email, network error, and wrong credentials
        const msg = error.message.toLowerCase()
        if (msg.includes('email not confirmed') || msg.includes('verify your email')) {
          setNeedsVerification(true)
          setError('Please verify your email before signing in. Check your inbox for the confirmation link.')
        } else if (msg.includes('invalid login credentials')) {
          setError('Invalid login credentials. Please check your email and password.')
        } else if (msg.includes('failed to fetch') || msg.includes('networkerror')) {
          setError('Unable to reach the authentication server. Please check your internet connection and try again.')
        } else {
          setError(error.message)
        }
        return
      }
      
      if (data?.user) {
        setUser(data.user)
        navigate('/')
      }
    } catch (err) {
      const msg = (err?.message || '').toLowerCase()
      if (msg.includes('failed to fetch') || msg.includes('networkerror')) {
        setError('Unable to reach the authentication server. Please check your internet connection and try again.')
      } else {
        setError('An unexpected error occurred. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-stretch">
      {/* Visual side */}
      <div className="hidden lg:block w-1/2 relative bg-brand-100">
        <img 
          src="/images/men/clothing/formal-shirts/fshirt1.webp" 
          alt="Fashion" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-brand-950/20 mix-blend-multiply" />
        <div className="absolute bottom-16 left-16 right-16 text-white text-center">
          <h2 className="font-serif text-4xl mb-4 font-bold">Premium Style.</h2>
          <p className="text-white/90">Sign in to access your wishlist, order history, and exclusive member benefits.</p>
        </div>
      </div>
      
      {/* Form side */}
      <div className="flex-1 flex flex-col justify-center px-8 md:px-20 py-12 relative bg-white">
        <Link to="/" className="absolute top-12 left-8 md:left-20 text-xl font-serif font-bold tracking-wider text-brand-950">
          LAKSHMI FASHION
        </Link>
        <div className="max-w-sm w-full mx-auto">
          <h1 className="text-3xl font-serif font-bold mb-2">Welcome Back</h1>
          <p className="text-brand-500 mb-6 text-sm">Please sign in to your account.</p>

          <AnimatePresence>
            {signupSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 p-4 rounded-xl border border-green-100 mb-6 flex items-start gap-3"
              >
                <CheckCircle2 size={18} className="text-green-600 mt-0.5 shrink-0" />
                <p className="text-[11px] leading-relaxed text-green-700 font-medium">
                  Account created successfully! Please verify your email before signing in.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <form className="space-y-4" onSubmit={handleLogin}>
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs rounded-md mb-4 space-y-2">
                <p>{error}</p>
                {needsVerification && email.trim() && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={isResending}
                    className="text-brand-950 font-bold underline hover:text-brand-700 disabled:opacity-50"
                  >
                    {isResending ? 'Sending verification link...' : 'Resend verification email'}
                  </button>
                )}
              </div>
            )}
            {resendMessage && (
              <div className="p-3 bg-green-50 border border-green-100 text-green-700 text-xs rounded-md mb-4">
                {resendMessage}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-brand-700 mb-1">Email</label>
              <input 
                type="email" 
                required
                placeholder="you@example.com" 
                className="input-field" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="block text-sm font-medium text-brand-700">Password</label>
                <Link to="/forgot-password" className="text-xs text-brand-500 hover:text-brand-950">Forgot password?</Link>
              </div>
              <input 
                type="password" 
                required
                placeholder="••••••••" 
                className="input-field" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <div className="flex items-center mb-6">
              <input type="checkbox" id="remember" className="w-4 h-4 accent-brand-950 rounded-sm" />
              <label htmlFor="remember" className="ml-2 text-sm text-brand-600">Remember me</label>
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 size={18} className="animate-spin" />}
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="bg-brand-50/50 p-4 rounded-xl border border-brand-100 mt-10 mb-6 flex items-start gap-3">
            <Info size={18} className="text-brand-400 mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed text-brand-600">
              If you are new, please <Link to="/signup" className="text-brand-950 font-bold hover:underline hover:text-brand-800 transition-all">create an account</Link> first. 
              After signing up, verify your email, then sign in to continue.
            </p>
          </div>
          
          <div className="text-center text-sm text-brand-500">
            Don't have an account? <Link to="/signup" className="text-brand-950 font-bold hover:text-brand-700 transition-all hover:underline underline-offset-4 ml-1">Sign up here</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState, type FormEvent, type MouseEvent } from 'react'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { ADMIN_CREDENTIALS, InvalidCredentialsError } from '../auth.service'
import { useAuth } from '../auth-context'
import { getLoginError } from '../validation'

export function LoginForm() {
  const { signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const validationError = getLoginError(email, password)
    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)
    try {
      await signIn(email, password, remember)
      setSuccess('Sign-in successful.')
    } catch (cause) {
      setError(cause instanceof InvalidCredentialsError ? cause.message : 'Unable to sign in. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleSso(provider: 'Google' | 'GitHub') {
    setError(`${provider} sign-in isn't available in this demo yet.`)
  }

  function preventNavigation(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
  }

  const labelClass =
    'flex flex-col gap-1.5 font-mono text-[11px] font-medium tracking-[0.1em] uppercase'

  return (
    <main className="login-main athena-grid flex min-h-screen min-h-dvh flex-col items-center justify-center">
      <div className="mb-5 w-full max-w-[416px] text-center text-[15px] font-semibold tracking-[0.2em] min-[900px]:hidden">
        ATHENA
      </div>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="corner-accent relative flex w-full max-w-[416px] flex-col gap-4 border border-line bg-surface p-5 sm:p-7"
      >
        <div className="flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.1em] uppercase">
          <span aria-hidden="true" className="h-0.5 w-[18px] bg-accent" />
          Access
        </div>

        <div>
          <h1 className="m-0 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em]">Sign in to Athena</h1>
          <p className="mt-1 mb-0 text-muted">
            New here?{' '}
            <a href="#" onClick={preventNavigation}>
              Create an account
            </a>
          </p>
        </div>

        <div className="border border-line bg-input/60 px-3 py-2.5 text-xs">
          <div className="mb-1 font-mono text-[10px] tracking-[0.1em] text-accent uppercase">Admin demo access</div>
          <div className="text-muted">Email: <span className="break-all text-foreground">{ADMIN_CREDENTIALS.email}</span></div>
          <div className="text-muted">Password: <span className="break-all text-foreground">{ADMIN_CREDENTIALS.password}</span></div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="outline" onClick={() => handleSso('Google')}>
            Google
          </Button>
          <Button variant="outline" onClick={() => handleSso('GitHub')}>
            GitHub
          </Button>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.1em] text-muted uppercase before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          or continue with email
        </div>

        <label className={labelClass}>
          Email
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            invalid={Boolean(error) && !email.trim()}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
              if (success) setSuccess('')
            }}
            className="font-sans text-base font-normal tracking-normal normal-case sm:text-sm"
          />
        </label>

        <label htmlFor="password" className={`${labelClass} -mb-2.5`}>
          Password
        </label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            invalid={Boolean(error) && !password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError('')
              if (success) setSuccess('')
            }}
            className="pr-16 font-sans text-base font-normal tracking-normal normal-case sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute top-0 right-0 flex h-11 min-w-11 cursor-pointer items-center justify-center border-0 bg-transparent px-2.5 font-mono text-xs text-muted hover:text-foreground"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex min-h-11 flex-row items-center gap-2 text-[13px] font-normal">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 [accent-color:var(--color-accent)]"
            />
            Keep me signed in
          </label>
          <a href="#" onClick={preventNavigation} className="inline-flex min-h-11 items-center">
            Forgot password?
          </a>
        </div>

        <div id="login-feedback" role="status" aria-live="polite" className={`min-h-5 text-[13px] ${error ? 'text-danger' : 'text-accent'}`}>
          {error || success}
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <footer className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 font-mono text-[11px] tracking-[0.1em] text-muted uppercase sm:mt-8">
        <a href="#" onClick={preventNavigation} className="text-inherit hover:text-foreground">
          Privacy
        </a>
        <a href="#" onClick={preventNavigation} className="text-inherit hover:text-foreground">
          Terms
        </a>
        <span>v0.1.0</span>
      </footer>
    </main>
  )
}

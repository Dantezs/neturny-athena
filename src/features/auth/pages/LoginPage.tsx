import { useEffect } from 'react'
import { LoginAside } from '../components/LoginAside'
import { LoginForm } from '../components/LoginForm'

export function LoginPage() {
  useEffect(() => {
    document.title = 'Athena — sign in'
  }, [])

  return (
    <div className="grid min-h-screen min-h-dvh grid-cols-1 min-[900px]:grid-cols-[1.15fr_1fr]">
      <LoginAside />
      <LoginForm />
    </div>
  )
}

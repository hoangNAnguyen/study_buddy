import { Suspense } from 'react'
import { signIn, signUp } from './actions'

type Props = { searchParams: Promise<{ error?: string }> }

export default function LoginPage({ searchParams }: Props) {
    return (
    <form>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button formAction={signIn}>Sign in</button>
        <button formAction={signUp}>Sign up</button>
        <Suspense>
        <ErrorMessage searchParams={searchParams} />
        </Suspense>
    </form>
    )
}

// This part waits for the address
async function ErrorMessage({ searchParams }: Props) {
    const { error } = await searchParams
    return error ? <p>{error}</p> : null
}
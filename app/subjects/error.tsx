'use client'

export default function Error({ retry } : { retry: () => void}) {
    return (
        <main>
            <h2>An error has occurred. Please try again!</h2>
            <button onClick={retry}>Reload</button>
        </main>
    )
}
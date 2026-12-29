import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createSubject, deleteSubject, updateSubject } from './actions'
import { signOut } from '../login/actions'
import { Suspense } from 'react'
import { connection } from 'next/server'
import Link from 'next/link'

export default function SubjectsPage() {
    return (
        <main>
            <h1>Subjects</h1>
            <form action = {signOut}>
                <button type="submit">Sign Out</button>
            </form>
            <form action={createSubject}>
                <input name="name" placeholder="New subject" required />
                <button type="submit">Add</button>
            </form>
            <Suspense fallback={<p>Loading...</p>}>
                <SubjectList />
            </Suspense>
        </main>
    )
}

async function SubjectList() {
    await connection() // wait for a real visit before running the rest

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: subjects, error } = await supabase
        .from('subjects')
        .select('id, name')
        .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)

    return (
        <ul>
            {subjects.map((s) => (
                <li key={s.id}>
                    <Link href={`/subjects/${s.id}`}>{s.name}</Link>
                    <form action={deleteSubject}>
                        <input type="hidden" name="id" value={s.id} />
                        <button type="submit">Delete</button>
                    </form>
                    <form action={updateSubject}>
                        <input type="hidden" name="id" value={s.id} />
                        <input name="name" defaultValue={s.name} required />
                        <button type="submit">Save</button>
                    </form>
                </li>
            ))}
        </ul>
    )
}
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createSubject(formData: FormData) {
    const name = String(formData.get('name') ?? '').trim()
    if (!name) return

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { error } = await supabase
    .from('subjects')
    .insert({ name, user_id: user.id })
    if (error) throw new Error(error.message)

    revalidatePath('/subjects')
}

export async function deleteSubject(formData: FormData) {
    const id = String(formData.get('id') ?? '').trim()
    if (!id) return

    const supabase = await createClient()
    const { data: {user} } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const {error} = await supabase.from('subjects').delete().eq('id', id)
    if (error) throw new Error(error.message)

    revalidatePath('/subjects')
}
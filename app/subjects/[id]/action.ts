'use server'

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export async function addDocument(formData: FormData) {

    // Prepare form data
    const subjectId = Number(formData.get('subject_id'))
    const title  = String(formData.get('title') ?? '').trim()
    const content = String(formData.get('content') ?? '')

    // Server side checks: stop invalid id and blank title
    if (!Number.isInteger(subjectId) || !title) return

    const supabase = await createClient()
    const { error } = await supabase
    .from('documents')
    .insert({subject_id: subjectId, title, content})

    // Catch error returned by supabase
    if (error) throw new Error(error.message)

    // Reload data o the new note appears
    revalidatePath(`/subjects/${subjectId}`)
}

export async function deleteDocument(formData: FormData) {
    const id = formData.get('id')
    const subjectId = formData.get('subject_id')

    const supabase = await createClient()
    const { error } = await supabase
    .from('documents')
    .delete().eq('id', id).eq('subject_id', subjectId)

    if (error) throw new Error(error.message)

    revalidatePath(`/subjects/${subjectId}`)
}

export async function updateDocument(formData: FormData) {
    // Prepare form data
    const id = formData.get('id')
    const subjectId = Number(formData.get('subject_id'))
    const title  = String(formData.get('title') ?? '').trim()
    const content = String(formData.get('content') ?? '')

    // Server side checks: stop invalid id and blank title
    if (!Number.isInteger(subjectId) || !title) return

    const supabase = await createClient()

    const { error } = await supabase
    .from('documents')
    .update({title, content})
    .eq('id', id).eq('subject_id', subjectId)

    if (error) throw new Error(error.message)

    revalidatePath(`/subjects/${subjectId}`)
}
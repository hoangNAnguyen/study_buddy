'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { encode } from 'punycode';

// Get the email and password out of the submitted form
function readForm(formData: FormData) {
    return {
        email: formData.get('email') as string,
        password: formData.get('password') as string
    }
}

// Sign In
export async function signIn(formData: FormData)
{
    const supabase = await createClient();
    const {error} = await supabase.auth.signInWithPassword(readForm(formData))
    if (error) 
        redirect ('/login?error=' + encodeURIComponent(error.message))
    redirect('/')
}

// Sign Up
export async function signUp(formData: FormData) {
    const supabase = await createClient()
    const { error } = await supabase.auth.signUp(readForm(formData))
    if (error) 
        redirect('/login?error=' + encodeURIComponent(error.message))
    redirect('/')
}

// Sign Out
export async function signOut() {
    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()
    if (error) 
        redirect('/login?error=' + encodeURIComponent('Failed to log out'))
    redirect('/login')
}


import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = createClient()
    // Essaie d'abord exchangeCodeForSession (magic link / OAuth)
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    // Si ça échoue, c'est un access_token direct (password flow)
    if (error) {
      await supabase.auth.setSession({
        access_token: code,
        refresh_token: searchParams.get('refresh') ?? '',
      })
    }
  }

  return NextResponse.redirect(`${origin}/`)
}

/* import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  if (code) {
    const supabase = createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }
  return NextResponse.redirect(`${origin}/`)
} */
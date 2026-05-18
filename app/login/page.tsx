'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TrendingUp, Mail, ArrowRight, CheckCircle } from 'lucide-react'

type Mode = 'magic' | 'password'

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const supabase = createClient()

  async function handleMagicLink() {
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/` },
    })
    setLoading(false)
    if (error) setError(error.message)
    else setSent(true)
  }

/* async function handlePassword() {
    setLoading(true); setError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    console.log('auth result:', { data, error })
    if (error) { setError(error.message); setLoading(false); return }
    if (data.session) {
      await new Promise(r => setTimeout(r, 500))
      window.location.replace('/')
    }
  } */

    async function handlePassword() {
  setLoading(true); setError('')
  
  // 1. Login normal pour vérifier les credentials
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) { setError(error.message); setLoading(false); return }
  
  // 2. Passer par la route /auth/callback avec le token comme "code"
  if (data.session) {
  const params = new URLSearchParams({
    code: data.session.access_token,
    refresh: data.session.refresh_token,
  })
  window.location.replace(`/auth/callback?${params}`)
}
}

  const inp: React.CSSProperties = {
    width: '100%', padding: '11px 14px', fontSize: 14,
    border: '1px solid var(--border2)', borderRadius: 10,
    background: 'var(--surface)', color: 'var(--text)',
    fontFamily: 'DM Sans, sans-serif', outline: 'none',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        {/* Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}>
          <div style={{ width: 100, height: 100, borderRadius: 12, background: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
            <img src="/img/logo.png" alt="" />
            {/* <TrendingUp size={22} color="var(--bg)" /> */}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 4 }}>EmiTek</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)' }}>Cartographie digitale collaborative</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 28 }}>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <CheckCircle size={36} color="var(--c-normale)" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>Vérifiez votre boîte mail</p>
              <p style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.5 }}>Un lien de connexion a été envoyé à <strong>{email}</strong>. Cliquez dessus pour accéder à ProjectMap.</p>
            </div>
          ) : (
            <>
              {/* Mode tabs */}
              <div style={{ display: 'flex', gap: 0, marginBottom: 20, border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                {(['magic', 'password'] as Mode[]).map(m => (
                  <button key={m} onClick={() => { setMode(m); setError(''); }}
                    style={{ flex: 1, padding: '8px 0', fontSize: 12, fontWeight: mode === m ? 500 : 400, border: 'none', borderRight: m === 'magic' ? '1px solid var(--border)' : 'none', background: mode === m ? 'var(--text)' : 'var(--surface)', color: mode === m ? '#fff' : 'var(--text2)', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
                    {m === 'magic' ? '✉ Magic link' : '🔑 Mot de passe'}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Adresse email</label>
                  <input style={inp} type="email" placeholder="vous@entreprise.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') mode === 'magic' ? handleMagicLink() : handlePassword() }} />
                </div>

                {mode === 'password' && (
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>Mot de passe</label>
                    <input style={inp} type="password" placeholder="••••••••"
                      value={password} onChange={e => setPassword(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handlePassword() }} />
                  </div>
                )}

                {error && (
                  <p style={{ fontSize: 12, color: 'var(--c-critique)', background: 'var(--c-critique-bg)', padding: '8px 12px', borderRadius: 8 }}>{error}</p>
                )}

                <button
                  onClick={mode === 'magic' ? handleMagicLink : handlePassword}
                  disabled={loading || !email || (mode === 'password' && !password)}
                  style={{ marginTop: 4, width: '100%', padding: '11px 0', fontSize: 14, fontWeight: 500, borderRadius: 10, border: 'none', background: loading || !email ? 'var(--border2)' : 'var(--text)', color: '#fff', cursor: loading || !email ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'DM Sans, sans-serif', transition: 'background 0.15s' }}>
                  {loading ? 'Connexion…' : mode === 'magic' ? 'Envoyer le lien' : 'Se connecter'}
                  {!loading && <ArrowRight size={14} />}
                </button>
              </div>

              <p style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', marginTop: 16, lineHeight: 1.4 }}>
                {mode === 'magic'
                  ? 'Un email sécurisé vous sera envoyé — aucun mot de passe requis.'
                  : 'Utilisez un compte créé dans votre dashboard Supabase.'}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

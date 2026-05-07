import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setError(error.message)
      else setMessage('確認メールば送ったけん！チェックしてね')
    }
    setLoading(false)
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>𝕏</h1>
        <h2 style={styles.title}>{isLogin ? 'ログイン' : 'アカウント作成'}</h2>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="email"
            placeholder="メールアドレス"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="password"
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
          {error && <p style={styles.error}>{error}</p>}
          {message && <p style={styles.success}>{message}</p>}
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? '処理中...' : (isLogin ? 'ログイン' : 'アカウント作成')}
          </button>
        </form>

        <button onClick={() => { setIsLogin(!isLogin); setError(''); setMessage('') }} style={styles.toggle}>
          {isLogin ? 'アカウントがない？ → 登録' : 'すでにアカウントある？ → ログイン'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  card: {
    backgroundColor: '#000',
    padding: '40px',
    borderRadius: '16px',
    border: '1px solid #2f3336',
    width: '100%',
    maxWidth: '400px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  logo: {
    color: '#fff',
    fontSize: '48px',
    margin: 0,
  },
  title: {
    color: '#fff',
    fontSize: '24px',
    margin: 0,
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  input: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #2f3336',
    backgroundColor: '#000',
    color: '#fff',
    fontSize: '16px',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  button: {
    padding: '12px',
    borderRadius: '24px',
    border: 'none',
    backgroundColor: '#fff',
    color: '#000',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    width: '100%',
  },
  toggle: {
    background: 'none',
    border: 'none',
    color: '#1d9bf0',
    cursor: 'pointer',
    fontSize: '14px',
  },
  error: {
    color: '#f4212e',
    fontSize: '14px',
    margin: 0,
  },
  success: {
    color: '#00ba7c',
    fontSize: '14px',
    margin: 0,
  },
}

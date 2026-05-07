import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Feed({ user }) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [posting, setPosting] = useState(false)

  const fetchPosts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(username)')
      .order('created_at', { ascending: false })
      .limit(50)
    if (!error) setPosts(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchPosts()

    const channel = supabase
      .channel('posts-channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, () => {
        fetchPosts()
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const handlePost = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setPosting(true)
    await supabase.from('posts').insert({ content: content.trim(), user_id: user.id })
    setContent('')
    setPosting(false)
  }

  const handleDelete = async (postId) => {
    await supabase.from('posts').delete().eq('id', postId)
    setPosts(posts.filter(p => p.id !== postId))
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleString('ja-JP', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <h1 style={styles.logo}>𝕏</h1>
        <div style={styles.userInfo}>
          <p style={styles.email}>{user.email}</p>
          <button onClick={handleLogout} style={styles.logoutBtn}>ログアウト</button>
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.headerTitle}>ホーム</h2>
        </div>

        <form onSubmit={handlePost} style={styles.postForm}>
          <div style={styles.postAvatar}>👤</div>
          <div style={styles.postInputArea}>
            <textarea
              placeholder="いまどうしてる？"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={280}
              style={styles.textarea}
            />
            <div style={styles.postFooter}>
              <span style={styles.charCount}>{280 - content.length}</span>
              <button type="submit" disabled={posting || !content.trim()} style={styles.postBtn}>
                {posting ? '投稿中...' : '投稿する'}
              </button>
            </div>
          </div>
        </form>

        <div style={styles.divider} />

        {loading ? (
          <p style={styles.loadingText}>読み込み中...</p>
        ) : (
          posts.map(post => (
            <div key={post.id} style={styles.postCard}>
              <div style={styles.postAvatar}>👤</div>
              <div style={styles.postContent}>
                <div style={styles.postMeta}>
                  <span style={styles.postUser}>{post.profiles?.username || post.user_id.slice(0, 8)}</span>
                  <span style={styles.postDate}>{formatDate(post.created_at)}</span>
                  {post.user_id === user.id && (
                    <button onClick={() => handleDelete(post.id)} style={styles.deleteBtn}>🗑</button>
                  )}
                </div>
                <p style={styles.postText}>{post.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#000',
    color: '#fff',
    display: 'flex',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  sidebar: {
    width: '240px',
    padding: '16px',
    borderRight: '1px solid #2f3336',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  logo: {
    fontSize: '36px',
    margin: 0,
    color: '#fff',
  },
  userInfo: {
    marginTop: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  email: {
    margin: 0,
    fontSize: '13px',
    color: '#8b98a5',
    wordBreak: 'break-all',
  },
  logoutBtn: {
    padding: '8px 16px',
    borderRadius: '24px',
    border: '1px solid #2f3336',
    backgroundColor: 'transparent',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
  },
  main: {
    flex: 1,
    borderRight: '1px solid #2f3336',
    maxWidth: '600px',
  },
  header: {
    padding: '16px',
    borderBottom: '1px solid #2f3336',
    position: 'sticky',
    top: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    backdropFilter: 'blur(4px)',
  },
  headerTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 'bold',
  },
  postForm: {
    padding: '16px',
    display: 'flex',
    gap: '12px',
    borderBottom: '1px solid #2f3336',
  },
  postAvatar: {
    fontSize: '32px',
    flexShrink: 0,
  },
  postInputArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  textarea: {
    width: '100%',
    minHeight: '80px',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: '18px',
    resize: 'none',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  postFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '12px',
    borderTop: '1px solid #2f3336',
    paddingTop: '12px',
  },
  charCount: {
    color: '#8b98a5',
    fontSize: '14px',
  },
  postBtn: {
    padding: '8px 20px',
    borderRadius: '24px',
    border: 'none',
    backgroundColor: '#1d9bf0',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  divider: {
    height: '8px',
    backgroundColor: '#16181c',
    borderTop: '1px solid #2f3336',
    borderBottom: '1px solid #2f3336',
  },
  loadingText: {
    textAlign: 'center',
    color: '#8b98a5',
    padding: '32px',
  },
  postCard: {
    padding: '16px',
    borderBottom: '1px solid #2f3336',
    display: 'flex',
    gap: '12px',
  },
  postContent: {
    flex: 1,
  },
  postMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
  },
  postUser: {
    fontWeight: 'bold',
    fontSize: '15px',
  },
  postDate: {
    color: '#8b98a5',
    fontSize: '14px',
  },
  deleteBtn: {
    marginLeft: 'auto',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    opacity: 0.6,
  },
  postText: {
    margin: 0,
    fontSize: '15px',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
}

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import api from '../api/client';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('General');

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notes');
      setNotes(res.data);
    } catch (err) {
      setError('Failed to fetch notes. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await api.post('/notes', {
        title,
        content,
        tag: tag || 'General',
      });

      setNotes([res.data, ...notes]);
      setTitle('');
      setContent('');
      setIsCreating(false);
    } catch (err) {
      setError('Could not save note. Try again.');
    }
  };

  const toggleFavorite = async (id, currentStatus) => {
    // Optimistic UI update for immediate response
    setNotes(notes.map((n) => 
      n.id === id ? { ...n, favorite: !currentStatus } : n
    ));

    try {
      await api.patch(`/notes/${id}`, {
        favorite: !currentStatus,
      });
    } catch (err) {
      // Revert if API call fails
      setNotes(notes.map((n) => 
        n.id === id ? { ...n, favorite: currentStatus } : n
      ));
      setError('Failed to update favorite status.');
    }
  };

  const deleteNote = async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      setNotes(notes.filter((n) => n.id !== id));
    } catch (err) {
      setError('Failed to delete note.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title?.toLowerCase().includes(search.toLowerCase()) ||
      note.content?.toLowerCase().includes(search.toLowerCase()) ||
      note.tag?.toLowerCase().includes(search.toLowerCase());

    if (activeTab === 'favorites') return matchesSearch && note.favorite;
    return matchesSearch;
  });

  return (
    <div style={styles.appContainer}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <span style={styles.logoIcon}>❖</span>
          <span style={styles.logoText}>Lisso Notes</span>
        </div>

        <nav style={styles.navGroup}>
          <button
            style={{ ...styles.navItem, ...(activeTab === 'all' ? styles.activeNavItem : {}) }}
            onClick={() => setActiveTab('all')}
          >
            <span>📝</span> All Notes
          </button>
          <button
            style={{ ...styles.navItem, ...(activeTab === 'favorites' ? styles.activeNavItem : {}) }}
            onClick={() => setActiveTab('favorites')}
          >
            <span>⭐</span> Favorites
          </button>
        </nav>

        <div style={styles.userSection}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user?.email?.[0]?.toUpperCase() || 'U'}</div>
            <div style={styles.userText}>
              <span style={styles.userName}>{user?.email?.split('@')[0] || 'User'}</span>
              <span style={styles.userRole}>Member</span>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} title="Sign Out">
            ↳
          </button>
        </div>
      </aside>

      <main style={styles.mainContent}>
        <header style={styles.header}>
          <div style={styles.searchContainer}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Search notes or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <button onClick={() => setIsCreating(!isCreating)} style={styles.primaryBtn}>
            {isCreating ? 'Cancel' : '+ New Note'}
          </button>
        </header>

        {error && <div style={styles.alert}>{error}</div>}

        {isCreating && (
          <form onSubmit={handleCreateNote} style={styles.createCard}>
            <h3 style={styles.cardSectionTitle}>Create New Note</h3>
            <input
              type="text"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={styles.titleInput}
              required
            />
            <textarea
              placeholder="Start typing your note..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={styles.textAreaInput}
              rows={3}
            />
            <div style={styles.formFooter}>
              <select value={tag} onChange={(e) => setTag(e.target.value)} style={styles.selectTag}>
                <option value="General">General</option>
                <option value="Design">Design</option>
                <option value="Work">Work</option>
                <option value="Academic">Academic</option>
              </select>
              <button type="submit" style={styles.saveBtn}>Save Note</button>
            </div>
          </form>
        )}

        <section style={styles.grid}>
          {loading ? (
            <div style={styles.emptyState}>Loading notes...</div>
          ) : filteredNotes.length === 0 ? (
            <div style={styles.emptyState}>
              <p>
                {activeTab === 'favorites'
                  ? 'No favorite notes yet. Click the star on any note to add it here!'
                  : 'No notes found. Create your first note to get started!'}
              </p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div 
                key={note.id} 
                style={{
                  ...styles.noteCard,
                  ...(note.favorite ? styles.favoriteNoteCard : {})
                }}
              >
                <div style={styles.noteHeader}>
                  <span style={styles.pillTag}>{note.tag || 'General'}</span>
                  <div style={styles.cardActions}>
                    <button 
                      onClick={() => toggleFavorite(note.id, note.favorite)} 
                      style={{
                        ...styles.iconBtn,
                        ...(note.favorite ? styles.activeFavoriteBtn : styles.inactiveFavoriteBtn)
                      }}
                      title={note.favorite ? "Remove from favorites" : "Add to favorites"}
                      aria-label={note.favorite ? "Unfavorite note" : "Favorite note"}
                    >
                      {note.favorite ? '★' : '☆'}
                    </button>
                    <button 
                      onClick={() => deleteNote(note.id)} 
                      style={styles.deleteBtn}
                      title="Delete note"
                      aria-label="Delete note"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <h3 style={styles.noteTitle}>{note.title}</h3>
                <p style={styles.noteContent}>{note.content}</p>

                <div style={styles.noteFooter}>
                  <span style={styles.noteDate}>
                    {note.created_at ? new Date(note.created_at).toLocaleDateString() : 'Just now'}
                  </span>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

const styles = {
  appContainer: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#EBE7E1',
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    padding: '16px',
    gap: '16px',
    boxSizing: 'border-box',
  },
  sidebar: {
    width: '260px',
    backgroundColor: '#F5F3EF',
    borderRadius: '24px',
    padding: '28px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    boxShadow: '0 10px 30px rgba(0,0,0,0.03)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '32px',
  },
  logoIcon: { fontSize: '22px' },
  logoText: { fontSize: '20px', fontWeight: '700', letterSpacing: '-0.5px', color: '#111' },
  navGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '999px',
    border: 'none',
    backgroundColor: 'transparent',
    fontSize: '14px',
    fontWeight: '600',
    color: '#666',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s ease',
  },
  activeNavItem: {
    backgroundColor: '#111111',
    color: '#FFFFFF',
    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '20px',
    borderTop: '1px solid #E5E2DC',
  },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#111111',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '14px',
  },
  userText: { display: 'flex', flexDirection: 'column' },
  userName: { fontSize: '13px', fontWeight: '600', color: '#111' },
  userRole: { fontSize: '11px', color: '#888' },
  logoutBtn: {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    color: '#777',
    padding: '4px 8px',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  searchContainer: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F5F3EF',
    borderRadius: '999px',
    padding: '10px 20px',
    gap: '10px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
  },
  searchIcon: { fontSize: '14px', opacity: 0.5 },
  searchInput: {
    border: 'none',
    backgroundColor: 'transparent',
    outline: 'none',
    width: '100%',
    fontSize: '14px',
  },
  primaryBtn: {
    backgroundColor: '#111111',
    color: '#FFFFFF',
    padding: '12px 24px',
    borderRadius: '999px',
    border: 'none',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
  },
  alert: {
    padding: '12px 16px',
    borderRadius: '16px',
    backgroundColor: '#FFF0ED',
    color: '#D9381E',
    fontSize: '13px',
    fontWeight: '500',
  },
  createCard: {
    backgroundColor: '#F5F3EF',
    borderRadius: '24px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
  },
  cardSectionTitle: { margin: 0, fontSize: '16px', fontWeight: '700', color: '#111' },
  titleInput: {
    padding: '12px 16px',
    borderRadius: '14px',
    border: '1px solid #E2DFD8',
    outline: 'none',
    fontSize: '15px',
    fontWeight: '600',
  },
  textAreaInput: {
    padding: '12px 16px',
    borderRadius: '14px',
    border: '1px solid #E2DFD8',
    outline: 'none',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  formFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  selectTag: {
    padding: '8px 14px',
    borderRadius: '999px',
    border: '1px solid #E2DFD8',
    backgroundColor: '#FFF',
    fontSize: '13px',
    fontWeight: '500',
  },
  saveBtn: {
    backgroundColor: '#111111',
    color: '#FFF',
    padding: '10px 20px',
    borderRadius: '999px',
    border: 'none',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  noteCard: {
    backgroundColor: '#F5F3EF',
    borderRadius: '24px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '180px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.03)',
    border: '1px solid transparent',
    transition: 'all 0.2s ease',
  },
  favoriteNoteCard: {
    border: '1px solid #E6D2B5',
    boxShadow: '0 8px 24px rgba(212, 160, 23, 0.08)',
  },
  noteHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  pillTag: {
    backgroundColor: '#E2DFD8',
    padding: '4px 12px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: '700',
    color: '#444',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  cardActions: { display: 'flex', gap: '8px', alignItems: 'center' },
  iconBtn: {
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '18px',
    padding: '6px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  activeFavoriteBtn: {
    color: '#D4A017',
    backgroundColor: 'rgba(212, 160, 23, 0.1)',
  },
  inactiveFavoriteBtn: {
    color: '#A09C94',
    backgroundColor: 'transparent',
  },
  deleteBtn: {
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '6px',
    color: '#A09C94',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  noteTitle: { fontSize: '16px', fontWeight: '700', color: '#111', margin: '12px 0 6px 0' },
  noteContent: { fontSize: '13px', color: '#666', lineHeight: '1.5', margin: 0, flex: 1 },
  noteFooter: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #EBE7E1' },
  noteDate: { fontSize: '11px', color: '#999', fontWeight: '500' },
  emptyState: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '60px 20px',
    color: '#888',
  },
};
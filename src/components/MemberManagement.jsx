import React, { useState, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Edit3, 
  UserX, 
  UserCheck, 
  Shield, 
  Mail, 
  CheckCircle2, 
  Sparkles,
  X,
  Trash2
} from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=120&auto=format&fit=crop&q=80',
];

export default function MemberManagement({ users, setUsers, attendances }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'anggota',
    avatar: AVATAR_PRESETS[0],
    is_active: true
  });

  // Calculate attendance count per user
  const userStats = useMemo(() => {
    const counts = {};
    users.forEach(u => { counts[u.id] = 0; });
    attendances.forEach(att => {
      att.user_ids?.forEach(uid => {
        if (counts[uid] !== undefined) counts[uid]++;
      });
    });
    return counts;
  }, [users, attendances]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (statusFilter === 'active' && !u.is_active) return false;
      if (statusFilter === 'inactive' && u.is_active) return false;
      
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(q);
        const matchesEmail = u.email.toLowerCase().includes(q);
        if (!matchesName && !matchesEmail) return false;
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, searchQuery]);

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      email: '',
      role: 'anggota',
      avatar: AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)],
      is_active: true
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      is_active: user.is_active
    });
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newUser = {
      id: `u${Date.now()}`,
      name: formData.name,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, '')}@piket.org`,
      role: formData.role,
      avatar: formData.avatar,
      is_active: formData.is_active
    };

    setUsers([...users, newUser]);
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingUser || !formData.name.trim()) return;

    setUsers(users.map(u => u.id === editingUser.id ? {
      ...u,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      avatar: formData.avatar,
      is_active: formData.is_active
    } : u));

    setEditingUser(null);
  };

  const toggleStatus = (userId) => {
    setUsers(users.map(u => u.id === userId ? { ...u, is_active: !u.is_active } : u));
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Yakin ingin menghapus anggota ini dari daftar piket?')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Bar */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Users size={22} color="#6366f1" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Manajemen Anggota Piket
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Kelola data anggota, peran hak akses, status keaktifan, dan pantau catatan kehadiran.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="btn btn-primary"
          style={{ padding: '0.6rem 1.25rem' }}
        >
          <UserPlus size={17} />
          Tambah Anggota Baru
        </button>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Total Anggota Terdaftar</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)' }}>{users.length} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>orang</span></div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Anggota Aktif</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#34d399' }}>
            {users.filter(u => u.is_active).length} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>aktif</span>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Admin Pengelola</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#818cf8' }}>
            {users.filter(u => u.role === 'admin').length} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>admin</span>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Nonaktif</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f87171' }}>
            {users.filter(u => !u.is_active).length} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>orang</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Filter pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Filter size={15} /> Role:
          </span>
          {['ALL', 'admin', 'anggota'].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              style={{
                padding: '0.35rem 0.8rem',
                fontSize: '0.8rem',
                borderRadius: 'var(--radius-full)',
                border: roleFilter === r ? '1px solid #6366f1' : '1px solid var(--border-subtle)',
                background: roleFilter === r ? 'var(--primary-light)' : 'rgba(255,255,255,0.03)',
                color: roleFilter === r ? '#818cf8' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              {r === 'ALL' ? 'Semua Role' : r === 'admin' ? '🛡️ Admin' : '👤 Anggota'}
            </button>
          ))}

          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>Status:</span>
          {[
            { label: 'Semua Status', value: 'ALL' },
            { label: 'Aktif', value: 'active' },
            { label: 'Nonaktif', value: 'inactive' },
          ].map(s => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              style={{
                padding: '0.35rem 0.8rem',
                fontSize: '0.8rem',
                borderRadius: 'var(--radius-full)',
                border: statusFilter === s.value ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                background: statusFilter === s.value ? 'var(--success-light)' : 'rgba(255,255,255,0.03)',
                color: statusFilter === s.value ? '#34d399' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', minWidth: '240px', flex: '1', maxWidth: '320px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Cari nama / email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field"
            style={{ paddingLeft: '2.4rem' }}
          />
        </div>

      </div>

      {/* Member Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1.25rem'
      }}>
        {filteredUsers.map(user => {
          const attendanceCount = userStats[user.id] || 0;
          return (
            <div
              key={user.id}
              className="glass-panel"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1rem',
                opacity: user.is_active ? 1 : 0.6,
                borderLeft: user.is_active ? (user.role === 'admin' ? '4px solid #818cf8' : '4px solid #10b981') : '4px solid #ef4444'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                      src={user.avatar}
                      alt={user.name}
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(99,102,241,0.4)' }}
                    />
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {user.name}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <Mail size={12} />
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </div>

                  <span className={user.is_active ? (user.role === 'admin' ? 'badge badge-primary' : 'badge badge-success') : 'badge badge-danger'}>
                    {user.is_active ? (user.role === 'admin' ? 'Admin' : 'Aktif') : 'Nonaktif'}
                  </span>
                </div>

                {/* Attendance badge info */}
                <div style={{
                  padding: '0.65rem 0.85rem',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Piket Selesai:</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399' }}>
                    {attendanceCount} kali
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <button
                  onClick={() => handleOpenEditModal(user)}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '0.45rem', fontSize: '0.775rem' }}
                >
                  <Edit3 size={14} />
                  Edit
                </button>

                <button
                  onClick={() => toggleStatus(user.id)}
                  style={{
                    padding: '0.45rem 0.75rem',
                    fontSize: '0.775rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    background: user.is_active ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
                    color: user.is_active ? '#f87171' : '#34d399',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                >
                  {user.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                  {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </button>

                <button
                  onClick={() => handleDeleteUser(user.id)}
                  style={{
                    padding: '0.45rem 0.6rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    background: 'rgba(239,68,68,0.1)',
                    color: '#f87171',
                    cursor: 'pointer'
                  }}
                  title="Hapus Anggota"
                >
                  <Trash2 size={14} />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {filteredUsers.length === 0 && (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Users size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Tidak ada anggota yang ditemukan
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Coba sesuaikan kata kunci pencarian atau filter status.
          </p>
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {(isAddModalOpen || editingUser) && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '500px',
            padding: '1.75rem',
            position: 'relative',
            boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
          }}>
            <button
              onClick={() => { setIsAddModalOpen(false); setEditingUser(null); }}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'rgba(255,255,255,0.06)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              {editingUser ? 'Edit Data Anggota' : 'Tambah Anggota Baru'}
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {editingUser ? 'Perbarui informasi profil dan peran akses.' : 'Masukkan detail anggota yang akan dijadwalkan piket.'}
            </p>

            <form onSubmit={editingUser ? handleSaveEdit : handleSaveAdd} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Muhammad Rizky"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Contoh: rizky@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    Peran / Role
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="select-field"
                  >
                    <option value="anggota">Anggota</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                    Status
                  </label>
                  <select
                    value={formData.is_active ? 'active' : 'inactive'}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'active' })}
                    className="select-field"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>
              </div>

              {/* Avatar Preset Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                  Pilih Avatar Profil
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                  {AVATAR_PRESETS.map((av, idx) => (
                    <img
                      key={idx}
                      src={av}
                      alt={`Avatar ${idx}`}
                      onClick={() => setFormData({ ...formData, avatar: av })}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        cursor: 'pointer',
                        border: formData.avatar === av ? '2px solid #6366f1' : '2px solid transparent',
                        transform: formData.avatar === av ? 'scale(1.1)' : 'scale(1)',
                        transition: 'all 0.15s ease'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => { setIsAddModalOpen(false); setEditingUser(null); }}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                >
                  {editingUser ? 'Simpan Perubahan' : 'Tambah Anggota'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Search, 
  Filter, 
  Calendar, 
  CheckCircle2, 
  Image as ImageIcon, 
  User, 
  MapPin, 
  Layers, 
  Award, 
  X,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  ShieldAlert,
  Sparkles,
  KeyRound
} from 'lucide-react';
import { verifyAdminPassword } from '../utils/auth';

export default function ReportRecap({ attendances, schedules, rooms, users, tasks, onDeleteAttendance }) {
  const [selectedRoom, setSelectedRoom] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState('ALL');
  const [dateRange, setDateRange] = useState('ALL');
  const [previewPhoto, setPreviewPhoto] = useState(null);

  // Password-protected delete state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Filtered attendances
  const filteredAttendances = useMemo(() => {
    return attendances.filter(att => {
      // Room filter
      if (selectedRoom !== 'ALL' && att.room_id !== selectedRoom) {
        return false;
      }

      // User filter
      if (selectedUser !== 'ALL' && !att.user_ids?.includes(selectedUser)) {
        return false;
      }

      // Date range filter
      if (dateRange !== 'ALL') {
        const attDate = new Date(att.timestamp);
        const now = new Date();
        if (dateRange === '7d') {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (attDate < sevenDaysAgo) return false;
        } else if (dateRange === '30d') {
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          if (attDate < thirtyDaysAgo) return false;
        }
      }

      return true;
    });
  }, [attendances, selectedRoom, selectedUser, dateRange]);

  // Member Leaderboard / Stats
  const memberCounts = useMemo(() => {
    const counts = {};
    users.forEach(u => { counts[u.id] = 0; });
    attendances.forEach(att => {
      att.user_ids?.forEach(uid => {
        if (counts[uid] !== undefined) counts[uid]++;
      });
    });
    return Object.entries(counts).map(([userId, count]) => ({
      user: users.find(u => u.id === userId),
      count
    })).sort((a, b) => b.count - a.count);
  }, [users, attendances]);

  // Top Active Member (or default PUTRA)
  const topMember = memberCounts[0]?.count > 0 ? memberCounts[0] : null;

  // Handle Delete Confirmation
  const handleOpenDeleteModal = (att) => {
    setDeleteTarget(att);
    setDeletePassword('');
    setDeleteError('');
    setShowPassword(false);
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    if (!deletePassword.trim()) {
      setDeleteError('Harap masukkan kata sandi admin!');
      return;
    }

    setIsDeleting(true);
    setDeleteError('');

    const isValid = await verifyAdminPassword(deletePassword.trim());

    if (isValid) {
      if (onDeleteAttendance && deleteTarget) {
        onDeleteAttendance(deleteTarget.id);
        const roomName = rooms.find(r => r.id === deleteTarget.room_id)?.name || 'Lantai';
        showToast(`✓ Laporan piket "${roomName}" berhasil dihapus!`);
      }
      setDeleteTarget(null);
      setDeletePassword('');
      setDeleteError('');
    } else {
      setDeleteError('Kata sandi admin salah! Penghapusan ditolak.');
    }
    setIsDeleting(false);
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredAttendances.length === 0) {
      alert('Tidak ada data untuk diekspor!');
      return;
    }

    const headers = ['ID,Tanggal,Jam,Lantai / Area,Petugas Piket,Catatan SOP,Jumlah Foto,Status'];
    const rows = filteredAttendances.map(att => {
      const room = rooms.find(r => r.id === att.room_id);
      const attUsers = users.filter(u => att.user_ids?.includes(u.id)).map(u => u.name).join(' & ');
      const dateObj = new Date(att.timestamp);
      const dateStr = dateObj.toLocaleDateString('id-ID');
      const timeStr = dateObj.toLocaleTimeString('id-ID');
      const photoCount = (att.photo_urls && att.photo_urls.length) || (att.photo_url ? 1 : 0);

      return `"${att.id}","${dateStr}","${timeStr}","${room?.name || 'Area Piket'}","${attUsers}","${att.notes || '-'}","${photoCount} Foto","${att.status}"`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap-piket-senin-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print function
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Header Bar */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <FileText size={22} color="#06b6d4" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Laporan & Rekap Kehadiran Piket Hari Senin
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Rekap data kehadiran piket (tersimpan otomatis selama <strong>1x24 Jam</strong>). Unduh CSV/Excel untuk arsip permanen.
          </p>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handlePrint}
            className="btn btn-secondary"
            style={{ padding: '0.55rem 1rem', fontSize: '0.825rem' }}
          >
            <Printer size={16} />
            Cetak Laporan
          </button>

          <button
            onClick={handleExportCSV}
            className="btn btn-primary"
            style={{ padding: '0.55rem 1.15rem', fontSize: '0.825rem' }}
          >
            <Download size={16} />
            Unduh CSV / Excel
          </button>
        </div>
      </div>

      {toastMsg && (
        <div style={{
          padding: '0.85rem 1.25rem',
          background: 'var(--success-light)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          borderRadius: 'var(--radius-md)',
          color: '#34d399',
          fontSize: '0.875rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Sparkles size={18} />
          {toastMsg}
        </div>
      )}

      {/* Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(99, 102, 241, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#818cf8'
          }}>
            <FileText size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {attendances.length}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Total Laporan Terkirim
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#34d399'
          }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {rooms.length > 0 ? `${schedules.filter(s => s.status === 'completed').length}/${rooms.length}` : '0/0'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Lantai Selesai Hari Ini
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(6, 182, 212, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#06b6d4'
          }}>
            <Award size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              PUTRA (ADMIN PUTRA)
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Penanggung Jawab Piket
            </div>
          </div>
        </div>

      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Filter Area / Lantai:
            </label>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value)}
              className="select-field"
              style={{ fontSize: '0.825rem', padding: '0.45rem 0.8rem' }}
            >
              <option value="ALL">Semua Area</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Filter Petugas:
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="select-field"
              style={{ fontSize: '0.825rem', padding: '0.45rem 0.8rem' }}
            >
              <option value="ALL">Semua Petugas</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Rentang Waktu:
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="select-field"
              style={{ fontSize: '0.825rem', padding: '0.45rem 0.8rem' }}
            >
              <option value="ALL">Semua Riwayat (Maks 24 Jam)</option>
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
            </select>
          </div>

        </div>

        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
          Ditemukan {filteredAttendances.length} data
        </span>
      </div>

      {/* Desktop Detailed Table */}
      <div className="glass-panel desktop-recap-table" style={{ overflowX: 'auto', padding: '0.5rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Tanggal & Jam</th>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Lantai / Area</th>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Petugas Hadir</th>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Foto Bukti</th>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Catatan SOP</th>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '0.85rem 1rem', fontWeight: 600, textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredAttendances.map(att => {
              const room = rooms.find(r => r.id === att.room_id);
              const attUsers = users.filter(u => att.user_ids?.includes(u.id));
              const dateStr = new Date(att.timestamp).toLocaleString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <tr key={att.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}>
                  
                  <td style={{ padding: '1rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', fontWeight: 500 }}>
                    {dateStr}
                  </td>

                  <td style={{ padding: '1rem', color: '#818cf8', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={14} />
                      {room?.name || 'Area Piket'}
                    </div>
                  </td>

                  {/* Petugas */}
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {attUsers.map(u => (
                        <span key={u.id} style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '0.15rem 0.5rem',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.75rem',
                          color: 'var(--text-primary)',
                          fontWeight: 500
                        }}>
                          👤 {u.name}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td style={{ padding: '1rem' }}>
                    {(() => {
                      const allPhotos = att.photo_urls && att.photo_urls.length > 0 ? att.photo_urls : (att.photo_url ? [att.photo_url] : []);
                      if (allPhotos.length === 0) {
                        return <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>-</span>;
                      }
                      return (
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                          {allPhotos.map((url, pIdx) => (
                            <div
                              key={pIdx}
                              onClick={() => setPreviewPhoto(url)}
                              style={{
                                width: '42px',
                                height: '32px',
                                borderRadius: 'var(--radius-sm)',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                position: 'relative',
                                border: '1.5px solid rgba(99,102,241,0.4)',
                                boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                              }}
                              title={`Klik untuk perbesar Foto #${pIdx + 1}`}
                            >
                              <img src={url} alt={`Bukti ${pIdx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </td>

                  <td style={{ padding: '1rem', color: 'var(--text-secondary)', maxWidth: '240px' }}>
                    {att.notes || '-'}
                  </td>

                  <td style={{ padding: '1rem' }}>
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} />
                      Terverifikasi
                    </span>
                  </td>

                  {/* Aksi: Hapus dengan Password */}
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button
                      onClick={() => handleOpenDeleteModal(att)}
                      style={{
                        padding: '0.4rem 0.75rem',
                        background: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        borderRadius: 'var(--radius-md)',
                        color: '#f87171',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        transition: 'all 0.15s'
                      }}
                      title="Hapus baris laporan ini (Dilindungi Password)"
                    >
                      <Trash2 size={13} />
                      Hapus
                    </button>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredAttendances.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Belum ada data kehadiran yang cocok dengan filter yang dipilih.
          </div>
        )}
      </div>

      {/* Mobile Card List (Optimized for Smartphone Screens) */}
      <div className="mobile-recap-cards" style={{ display: 'none', flexDirection: 'column', gap: '0.85rem' }}>
        {filteredAttendances.map(att => {
          const room = rooms.find(r => r.id === att.room_id);
          const attUsers = users.filter(u => att.user_ids?.includes(u.id));
          const allPhotos = att.photo_urls && att.photo_urls.length > 0 ? att.photo_urls : (att.photo_url ? [att.photo_url] : []);
          const dateStr = new Date(att.timestamp).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div
              key={att.id}
              className="glass-panel"
              style={{
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                borderLeft: '4px solid #10b981',
                background: 'rgba(17, 24, 39, 0.85)'
              }}
            >
              {/* Header: Room & Date */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff' }}>
                    {room?.name || 'Area Piket'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    📅 {dateStr} WIB
                  </div>
                </div>

                <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                  ✓ Terverifikasi
                </span>
              </div>

              {/* Petugas Badges */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {attUsers.map(u => (
                  <span
                    key={u.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.2rem 0.55rem',
                      background: 'rgba(99, 102, 241, 0.15)',
                      border: '1px solid rgba(99, 102, 241, 0.3)',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: '#c7d2fe'
                    }}
                  >
                    👤 {u.name}
                  </span>
                ))}
              </div>

              {/* Photo Thumbnails */}
              {allPhotos.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {allPhotos.map((url, pIdx) => (
                    <div
                      key={pIdx}
                      onClick={() => setPreviewPhoto(url)}
                      style={{
                        width: '58px',
                        height: '46px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: '1.5px solid #10b981',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                      }}
                    >
                      <img src={url} alt={`Bukti ${pIdx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              {att.notes && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.25)', padding: '0.5rem 0.65rem', borderRadius: '6px' }}>
                  📝 {att.notes}
                </div>
              )}

              {/* Footer: Delete Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.5rem' }}>
                <button
                  onClick={() => handleOpenDeleteModal(att)}
                  className="btn"
                  style={{
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.75rem',
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#f87171',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <Trash2 size={13} />
                  Hapus Laporan
                </button>
              </div>

            </div>
          );
        })}

        {filteredAttendances.length === 0 && (
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Belum ada data kehadiran yang cocok.
          </div>
        )}
      </div>

      {/* Password-Protected Delete Modal */}
      {deleteTarget && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2500,
          padding: '1rem'
        }}>
          <div className="glass-panel animate-fade-in" style={{
            width: '100%',
            maxWidth: '420px',
            padding: '2rem',
            border: '1.5px solid rgba(239, 68, 68, 0.4)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#f87171', marginBottom: '0.75rem' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff' }}>
                  Hapus Laporan Piket
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#f87171' }}>Dilindungi Kata Sandi Admin</span>
              </div>
            </div>

            <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', marginBottom: '1.25rem', fontSize: '0.825rem' }}>
              <div style={{ color: 'var(--text-muted)' }}>Lantai: <strong style={{ color: '#fff' }}>{rooms.find(r => r.id === deleteTarget.room_id)?.name || 'Lantai'}</strong></div>
              <div style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>Waktu: <span style={{ color: '#cbd5e1' }}>{new Date(deleteTarget.timestamp).toLocaleString('id-ID')}</span></div>
            </div>

            {deleteError && (
              <div style={{
                padding: '0.65rem 0.85rem',
                background: 'var(--danger-light)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: 'var(--radius-md)',
                color: '#f87171',
                fontSize: '0.8rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                marginBottom: '1rem'
              }}>
                <ShieldAlert size={15} />
                {deleteError}
              </div>
            )}

            <form onSubmit={handleConfirmDelete} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Masukkan Kata Sandi Admin:
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan kata sandi admin..."
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    className="input-field"
                    style={{ paddingRight: '2.5rem', fontSize: '0.9rem' }}
                    autoFocus
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
                <button
                  type="submit"
                  disabled={isDeleting}
                  className="btn btn-danger"
                  style={{ flex: 1, padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                >
                  <Trash2 size={14} />
                  {isDeleting ? 'Memverifikasi...' : 'Konfirmasi Hapus'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="btn btn-secondary"
                  style={{ padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {previewPhoto && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '1rem'
        }}>
          <div style={{ position: 'relative', maxWidth: '800px', width: '100%', textAlign: 'center' }}>
            <button
              onClick={() => setPreviewPhoto(null)}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>
            <img
              src={previewPhoto}
              alt="Preview Dokumentasi"
              style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: 'var(--radius-lg)', boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}
            />
          </div>
        </div>
      )}

    </div>
  );
}

import React from 'react';
import { CheckCircle2, Clock, MapPin, User, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function AttendanceList({ attendances, rooms, users }) {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={20} color="#10b981" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Galeri Dokumentasi & Bukti Kehadiran
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Semua catatan foto pekerjaan piket yang telah diverifikasi sistem.
          </p>
        </div>

        <div className="badge badge-success" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
          <CheckCircle2 size={15} />
          {attendances.length} Laporan Terverifikasi
        </div>
      </div>

      {/* Grid of Attendances */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1.25rem'
      }}>
        {attendances.map(att => {
          const room = rooms.find(r => r.id === att.room_id);
          const attUsers = users.filter(u => att.user_ids?.includes(u.id));
          const dateStr = new Date(att.timestamp).toLocaleString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div key={att.id} className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              
              {/* Photo Box */}
              <div style={{ position: 'relative', height: '200px', width: '100%', background: '#111827' }}>
                <img
                  src={att.photo_url}
                  alt="Bukti Piket"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  top: '0.75rem',
                  left: '0.75rem',
                  background: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(6px)',
                  padding: '0.25rem 0.65rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  border: '1px solid rgba(255, 255, 255, 0.15)'
                }}>
                  <MapPin size={12} color="#818cf8" />
                  {room?.name || 'Area Piket'}
                </div>

                <div style={{
                  position: 'absolute',
                  bottom: '0.75rem',
                  right: '0.75rem',
                  background: 'rgba(16, 185, 129, 0.9)',
                  padding: '0.2rem 0.55rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.7rem',
                  color: '#fff',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  <CheckCircle2 size={12} />
                  TERVERIFIKASI
                </div>
              </div>

              {/* Info Box */}
              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <Clock size={14} />
                  <span>{dateStr}</span>
                </div>

                <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', background: 'rgba(255,255,255,0.03)', padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                  "{att.notes}"
                </div>

                <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                    Anggota yang Melaksanakan:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {attUsers.map(u => (
                      <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-full)' }}>
                        <img
                          src={u.avatar}
                          alt={u.name}
                          style={{ width: '18px', height: '18px', borderRadius: '50%' }}
                        />
                        <span style={{ fontSize: '0.75rem', color: '#c7d2fe', fontWeight: 500 }}>
                          {u.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

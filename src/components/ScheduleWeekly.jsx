import React from 'react';
import { 
  Building2, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Sun,
  Moon
} from 'lucide-react';

export default function ScheduleWeekly({ 
  schedules, 
  rooms, 
  users, 
  tasks, 
  attendances,
  onSelectScheduleForAttendance 
}) {
  const total = rooms.length;
  const completed = schedules.filter(s => s.status === 'completed').length;
  const pending = total - completed;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={20} color="#6366f1" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Jadwal & Penugasan Piket Hari Senin
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Piket dilaksanakan setiap hari Senin dalam 2 shift: <strong>10:00 - 11:30 WIB</strong> & <strong>22:00 - 23:30 WIB</strong> oleh pasangan petugas di masing-masing lantai.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <div className="badge badge-success" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
            ✓ {completed} Lantai Selesai
          </div>
          <div className="badge badge-warning" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
            ⏳ {pending} Belum Dipiket
          </div>
        </div>
      </div>

      {/* Grid of Monday Floor Assignments */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1.25rem'
      }}>
        {rooms.map(room => {
          const schedule = schedules.find(s => s.room_id === room.id);
          const assignedUsers = users.filter(u => schedule?.user_ids?.includes(u.id));
          const assignedTasks = tasks.filter(t => schedule?.task_ids?.includes(t.id));
          const isDone = schedule?.status === 'completed';
          const latestAtt = attendances.find(a => a.room_id === room.id);

          return (
            <div
              key={room.id}
              className="glass-panel"
              style={{
                padding: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.15rem',
                borderLeft: isDone ? '4px solid #10b981' : '4px solid #6366f1',
                background: isDone ? 'rgba(16, 185, 129, 0.04)' : 'rgba(17, 24, 39, 0.75)'
              }}
            >
              <div>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      <Building2 size={18} color="#818cf8" />
                      {room.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      <Clock size={13} />
                      Shift: 10:00-11:30 & 22:00-23:30 WIB
                    </div>
                  </div>

                  <span className={isDone ? 'badge badge-success' : 'badge badge-primary'}>
                    {isDone ? 'Selesai' : 'Hari Senin'}
                  </span>
                </div>

                {/* Assigned Pair - Text only */}
                <div style={{ marginBottom: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Pasangan Petugas:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {assignedUsers.length > 0 ? (
                      assignedUsers.map(u => (
                        <div key={u.id} style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0.25rem 0.65rem',
                          background: 'rgba(99, 102, 241, 0.12)',
                          border: '1px solid rgba(99, 102, 241, 0.25)',
                          borderRadius: 'var(--radius-full)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: '#e0e7ff'
                        }}>
                          👤 {u.name}
                        </div>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: '#f87171' }}>Belum diatur admin</span>
                    )}
                  </div>
                </div>

                {/* Task List */}
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                    Tugas SOP:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                    {assignedTasks.map(t => (
                      <span key={t.id} style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.04)', padding: '0.15rem 0.45rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                        ✓ {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action */}
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                {isDone ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34d399', fontSize: '0.825rem', fontWeight: 600 }}>
                      <CheckCircle2 size={16} />
                      Bukti Terverifikasi
                    </div>
                    {latestAtt?.photo_url && (
                      <img src={latestAtt.photo_url} alt="Bukti" style={{ width: '40px', height: '30px', borderRadius: '4px', objectFit: 'cover' }} />
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => onSelectScheduleForAttendance(schedule || { room_id: room.id })}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '0.5rem', fontSize: '0.825rem' }}
                  >
                    <span>Isi Bukti Piket Lantai Ini</span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

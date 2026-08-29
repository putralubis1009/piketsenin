import React from 'react';
import { 
  Building2, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Sun,
  Moon,
  Users
} from 'lucide-react';

export default function ScheduleWeekly({ 
  schedules, 
  rooms, 
  users, 
  tasks, 
  attendances,
  onSelectScheduleForAttendance 
}) {
  // Helper to calculate Floor Progress Percentage & Status
  const getFloorProgress = (roomId) => {
    const schedule = schedules.find(s => s.room_id === roomId);
    const assignedUserIds = schedule?.user_ids || [];
    if (assignedUserIds.length === 0) {
      return { percent: 0, text: 'Belum Diatur', status: 'pending', completedCount: 0, totalCount: 0, submittedUserIds: [] };
    }

    const roomAttendances = attendances.filter(a => a.room_id === roomId);
    const submittedUserIds = [...new Set(roomAttendances.flatMap(a => a.user_ids || []))];
    const completedAssigned = assignedUserIds.filter(uid => submittedUserIds.includes(uid));

    const totalCount = assignedUserIds.length;
    const completedCount = completedAssigned.length;

    let percent = 0;
    let text = '0% MENUNGGU';
    let status = 'pending';

    if (completedCount === 0) {
      percent = 0;
      text = '0% MENUNGGU';
      status = 'pending';
    } else if (completedCount < totalCount) {
      percent = Math.round((completedCount / totalCount) * 100);
      text = `${percent}% PROGRES (${completedCount}/${totalCount} Petugas)`;
      status = 'in_progress';
    } else {
      percent = 100;
      text = `100% SELESAI (${completedCount}/${totalCount} Petugas)`;
      status = 'completed';
    }

    return { percent, text, status, completedCount, totalCount, submittedUserIds };
  };

  const total = rooms.length;
  const completed = rooms.filter(r => getFloorProgress(r.id).percent === 100).length;
  const inProgress = rooms.filter(r => {
    const p = getFloorProgress(r.id).percent;
    return p > 0 && p < 100;
  }).length;
  const pending = total - completed - inProgress;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={20} color="#6366f1" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Jadwal & Penugasan Pasangan Lantai Piket Senin
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Piket dilaksanakan setiap hari Senin dalam 2 shift: <strong>10:00 - 11:30 WIB</strong> & <strong>22:00 - 23:30 WIB</strong>. Petugas dapat melaksanakan shift secara mandiri (Progres 50% hingga 100%).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div className="badge badge-success" style={{ fontSize: '0.825rem', padding: '0.35rem 0.75rem' }}>
            ✓ {completed} Lantai Selesai 100%
          </div>
          {inProgress > 0 && (
            <div className="badge badge-primary" style={{ fontSize: '0.825rem', padding: '0.35rem 0.75rem' }}>
              ⚡ {inProgress} Lantai Progres 50%
            </div>
          )}
          <div className="badge badge-warning" style={{ fontSize: '0.825rem', padding: '0.35rem 0.75rem' }}>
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
          const prog = getFloorProgress(room.id);
          const isDone = prog.percent === 100;
          const isPartial = prog.percent > 0 && prog.percent < 100;

          let borderColor = '#6366f1';
          if (isDone) borderColor = '#10b981';
          else if (isPartial) borderColor = '#06b6d4';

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
                borderLeft: `4px solid ${borderColor}`,
                background: isDone ? 'rgba(16, 185, 129, 0.04)' : (isPartial ? 'rgba(6, 182, 212, 0.04)' : 'rgba(17, 24, 39, 0.75)')
              }}
            >
              <div>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      <Building2 size={18} color={borderColor} />
                      {room.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      <Clock size={13} />
                      Shift: 10:00-11:30 & 22:00-23:30 WIB
                    </div>
                  </div>

                  <span className={isDone ? 'badge badge-success' : (isPartial ? 'badge badge-primary' : 'badge badge-warning')}>
                    {prog.text}
                  </span>
                </div>

                {/* Progress Bar */}
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', marginBottom: '0.85rem' }}>
                  <div style={{
                    width: `${prog.percent}%`,
                    height: '100%',
                    background: isDone ? '#10b981' : (isPartial ? '#06b6d4' : 'transparent'),
                    transition: 'width 0.4s ease'
                  }} />
                </div>

                {/* Assigned Pair with individual check status */}
                <div style={{ marginBottom: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Pasangan Petugas:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {assignedUsers.length > 0 ? (
                      assignedUsers.map(u => {
                        const hasDone = prog.submittedUserIds.includes(u.id);
                        return (
                          <div key={u.id} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: '0.25rem 0.65rem',
                            background: hasDone ? 'rgba(16, 185, 129, 0.12)' : 'rgba(99, 102, 241, 0.12)',
                            border: hasDone ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(99, 102, 241, 0.25)',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: hasDone ? '#34d399' : '#e0e7ff'
                          }}>
                            <span>{hasDone ? '✅' : '👤'}</span> {u.name}
                            {hasDone && <span style={{ fontSize: '0.7rem', color: '#34d399' }}>(Piket Selesai)</span>}
                          </div>
                        );
                      })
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
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
                <button
                  onClick={onSelectScheduleForAttendance}
                  className="btn btn-secondary"
                  style={{ width: '100%', fontSize: '0.825rem', padding: '0.55rem' }}
                >
                  Buka Form Piket Lantai Ini
                  <ArrowRight size={14} />
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

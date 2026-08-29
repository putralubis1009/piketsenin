import React, { useState, useEffect } from 'react';
import { X, Upload, Check, Camera, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const SAMPLE_CLEANING_PHOTOS = [
  'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=600&auto=format&fit=crop&q=80',
];

export default function AttendanceModal({ 
  isOpen, 
  onClose, 
  rooms, 
  users, 
  tasks, 
  schedules,
  preSelectedSchedule,
  onSubmitAttendance 
}) {
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Synchronize when modal opens or preSelectedSchedule changes
  useEffect(() => {
    if (preSelectedSchedule) {
      setSelectedRoomId(preSelectedSchedule.room_id || '');
      setSelectedUserIds(preSelectedSchedule.user_ids || []);
      setSelectedTaskIds(preSelectedSchedule.task_ids || []);
    } else {
      setSelectedRoomId(rooms[0]?.id || '');
      setSelectedUserIds([]);
      setSelectedTaskIds([tasks[0]?.id || '']);
    }
    setPhotoUrl(SAMPLE_CLEANING_PHOTOS[Math.floor(Math.random() * SAMPLE_CLEANING_PHOTOS.length)]);
    setNotes('');
    setErrorMsg('');
  }, [isOpen, preSelectedSchedule, rooms, tasks]);

  if (!isOpen) return null;

  const toggleUser = (userId) => {
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter(id => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  const toggleTask = (taskId) => {
    if (selectedTaskIds.includes(taskId)) {
      setSelectedTaskIds(selectedTaskIds.filter(id => id !== taskId));
    } else {
      setSelectedTaskIds([...selectedTaskIds, taskId]);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoUrl(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedUserIds.length === 0) {
      setErrorMsg('Harap pilih minimal 1 anggota yang hadir piket!');
      return;
    }
    if (!selectedRoomId) {
      setErrorMsg('Harap pilih lantai/ruangan!');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    setTimeout(() => {
      // Trigger confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      onSubmitAttendance({
        id: `att-${Date.now()}`,
        schedule_id: preSelectedSchedule?.id || null,
        room_id: selectedRoomId,
        user_ids: selectedUserIds,
        task_ids: selectedTaskIds,
        timestamp: new Date().toISOString(),
        photo_url: photoUrl || SAMPLE_CLEANING_PHOTOS[0],
        notes: notes || 'Piket selesai dikerjakan sesuai SOP kebersihan.',
        status: 'verified'
      });

      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '580px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '1.75rem',
        position: 'relative',
        boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
        border: '1px solid rgba(99, 102, 241, 0.3)'
      }}>
        
        {/* Close button */}
        <button
          onClick={onClose}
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

        {/* Title */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={20} color="#6366f1" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Form Kehadiran & Bukti Piket
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Centang anggota yang bertugas, pilih lantai, dan lampirkan foto hasil kebersihan.
          </p>
        </div>

        {errorMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1rem',
            background: 'var(--danger-light)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: '#f87171',
            fontSize: '0.85rem',
            marginBottom: '1rem'
          }}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Floor / Room Select */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              1. Pilih Lantai / Area Piket
            </label>
            <select
              value={selectedRoomId}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="select-field"
              required
            >
              {rooms.map(room => (
                <option key={room.id} value={room.id}>
                  {room.name} (Lantai {room.floor})
                </option>
              ))}
            </select>
          </div>

          {/* Members Checkbox List */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              2. Centang Anggota yang Hadir ({selectedUserIds.length} terpilih)
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '0.5rem',
              maxHeight: '180px',
              overflowY: 'auto',
              padding: '0.5rem',
              background: 'rgba(0,0,0,0.25)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)'
            }}>
              {users.map(user => {
                const isSelected = selectedUserIds.includes(user.id);
                return (
                  <div
                    key={user.id}
                    onClick={() => toggleUser(user.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.45rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      background: isSelected ? 'var(--primary-light)' : 'rgba(255,255,255,0.03)',
                      border: isSelected ? '1px solid #6366f1' : '1px solid rgba(255,255,255,0.05)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: isSelected ? 'none' : '1.5px solid var(--text-muted)',
                      background: isSelected ? '#6366f1' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {isSelected && <Check size={13} color="#fff" />}
                    </div>
                    <img
                      src={user.avatar}
                      alt={user.name}
                      style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <span style={{ fontSize: '0.8rem', color: isSelected ? '#fff' : 'var(--text-secondary)', fontWeight: isSelected ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Task Types Checkbox */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              3. Pekerjaan yang Telah Diselesaikan
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {tasks.map(task => {
                const isSelected = selectedTaskIds.includes(task.id);
                return (
                  <button
                    type="button"
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    style={{
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.75rem',
                      borderRadius: 'var(--radius-full)',
                      border: isSelected ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                      background: isSelected ? 'var(--success-light)' : 'rgba(255,255,255,0.03)',
                      color: isSelected ? '#34d399' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem'
                    }}
                  >
                    {isSelected && <Check size={12} />}
                    {task.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photo Upload & Preview */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              4. Foto Dokumentasi Bukti Pekerjaan Selesai
            </label>
            
            <div style={{
              display: 'flex',
              gap: '1rem',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              {photoUrl && (
                <div style={{
                  position: 'relative',
                  width: '100px',
                  height: '80px',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: '2px solid #6366f1'
                }}>
                  <img
                    src={photoUrl}
                    alt="Bukti Piket"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              )}

              <div style={{ flex: 1 }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.65rem 1rem',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px dashed var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '0.825rem'
                }}>
                  <Camera size={16} />
                  <span>Ambil Foto / Pilih File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </label>
                
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => setPhotoUrl(SAMPLE_CLEANING_PHOTOS[Math.floor(Math.random() * SAMPLE_CLEANING_PHOTOS.length)])}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#818cf8',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    🔄 Ganti Foto Contoh
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
              5. Catatan Tambahan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Sabun toilet habis, sudah di-restock."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Submit Action */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-success"
              style={{ flex: 2 }}
            >
              {isSubmitting ? 'Menyimpan Bukti...' : 'Kirim Bukti & Verifikasi Kehadiran'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

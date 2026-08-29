import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  User, 
  Camera, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  AlertCircle, 
  Check, 
  Image as ImageIcon, 
  Send, 
  Sliders, 
  Layers, 
  ArrowRight, 
  PlusCircle, 
  Sun, 
  Moon,
  Calendar,
  Radio,
  Trash2,
  Plus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sendPiketNotificationToWebhook } from '../utils/webhook';

export default function HomeMondayPiket({ 
  rooms, 
  users, 
  tasks, 
  schedules, 
  setSchedules, 
  attendances, 
  onAddAttendance,
  onGoToAdmin
}) {
  // Realtime Live Clock State (Hours, Minutes, Seconds)
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentDateTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const formattedDate = currentDateTime.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Form State
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [photoUrls, setPhotoUrls] = useState([]); // Support up to 3 photos
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccessMsg, setFormSuccessMsg] = useState('');
  const [formErrorMsg, setFormErrorMsg] = useState('');

  // When rooms exist, ensure selectedRoomId is set
  useEffect(() => {
    if (rooms.length > 0) {
      if (!selectedRoomId || !rooms.some(r => r.id === selectedRoomId)) {
        setSelectedRoomId(rooms[0].id);
      }
    } else {
      setSelectedRoomId('');
    }
  }, [rooms, selectedRoomId]);

  // When room changes, populate assigned partner members (1-2 orang) for this floor
  useEffect(() => {
    if (selectedRoomId) {
      const schedule = schedules.find(s => s.room_id === selectedRoomId);
      if (schedule && schedule.user_ids && schedule.user_ids.length > 0) {
        setSelectedUserIds(schedule.user_ids);
      } else {
        const activeUsers = users.filter(u => u.is_active);
        setSelectedUserIds(activeUsers.slice(0, 2).map(u => u.id));
      }
      setSelectedTaskIds(tasks.map(t => t.id));
    }
  }, [selectedRoomId, schedules, tasks, users]);

  // Handle Multiple Photos Selection (Max 3 with auto-compression for smooth Telegram delivery)
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remainingSlots = 3 - photoUrls.length;
    if (remainingSlots <= 0) {
      alert('Maksimal hanya dapat mengunggah 3 foto!');
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);

    for (const file of filesToProcess) {
      try {
        const compressedBase64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const MAX_WIDTH = 1000;
              let width = img.width;
              let height = img.height;
              if (width > MAX_WIDTH) {
                height = Math.round((height * MAX_WIDTH) / width);
                width = MAX_WIDTH;
              }
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = event.target.result;
          };
          reader.readAsDataURL(file);
        });

        setPhotoUrls(prev => {
          if (prev.length >= 3) return prev;
          return [...prev, compressedBase64];
        });
      } catch (err) {
        console.error('Error processing photo:', err);
      }
    }

    e.target.value = '';
  };

  const handleRemovePhoto = (indexToRemove) => {
    setPhotoUrls(photoUrls.filter((_, idx) => idx !== indexToRemove));
  };

  const toggleUser = (userId) => {
    if (selectedUserIds.includes(userId)) {
      if (selectedUserIds.length === 1) {
        alert('Minimal harus ada 1 orang petugas piket!');
        return;
      }
      setSelectedUserIds(selectedUserIds.filter(id => id !== userId));
    } else {
      if (selectedUserIds.length >= 2) {
        setSelectedUserIds([selectedUserIds[1], userId]);
      } else {
        setSelectedUserIds([...selectedUserIds, userId]);
      }
    }
  };

  const toggleTask = (taskId) => {
    if (selectedTaskIds.includes(taskId)) {
      setSelectedTaskIds(selectedTaskIds.filter(id => id !== taskId));
    } else {
      setSelectedTaskIds([...selectedTaskIds, taskId]);
    }
  };

  // Submit Attendance
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedRoomId) {
      setFormErrorMsg('Harap pilih lantai piket!');
      return;
    }
    if (selectedUserIds.length === 0) {
      setFormErrorMsg('Harap pilih minimal 1 nama petugas piket!');
      return;
    }

    setIsSubmitting(true);
    setFormErrorMsg('');

    setTimeout(() => {
      // Confetti celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      const matchedSchedule = schedules.find(s => s.room_id === selectedRoomId);
      const room = rooms.find(r => r.id === selectedRoomId);
      const submissionTime = new Date();
      const recordedTimeStr = submissionTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }) + ' WIB';

      const newRecord = {
        id: `att-${Date.now()}`,
        schedule_id: matchedSchedule?.id || null,
        room_id: selectedRoomId,
        user_ids: selectedUserIds,
        task_ids: selectedTaskIds,
        shift: recordedTimeStr,
        timestamp: submissionTime.toISOString(),
        photo_url: photoUrls[0] || '',
        photo_urls: photoUrls, // Support all 3 photos
        notes: notes || `Piket ${room?.name || 'Lantai'} selesai dikerjakan pada pukul ${recordedTimeStr}.`,
        status: 'verified'
      };

      onAddAttendance(newRecord);

      // Trigger notification to Google Apps Script / Telegram Bot in background
      const petugasNames = users.filter(u => selectedUserIds.includes(u.id)).map(u => u.name);
      const taskNames = tasks.filter(t => selectedTaskIds.includes(t.id)).map(t => t.name);
      sendPiketNotificationToWebhook({
        room_name: room?.name,
        petugas_names: petugasNames,
        task_names: taskNames,
        shift: recordedTimeStr,
        timestamp: submissionTime.toISOString(),
        notes: notes,
        photo_urls: photoUrls
      }).catch(err => console.log('Webhook notify error:', err));

      setIsSubmitting(false);
      setFormSuccessMsg(`🎉 Bukti piket untuk "${room?.name}" (${photoUrls.length} foto) berhasil dikirim pada pukul ${recordedTimeStr}!`);
      setNotes('');
      setPhotoUrls([]);
      setTimeout(() => setFormSuccessMsg(''), 6000);
    }, 400);
  };

  const totalFloors = rooms.length;
  const completedFloors = schedules.filter(s => s.status === 'completed').length;
  const progressPercent = totalFloors > 0 ? Math.round((completedFloors / totalFloors) * 100) : 0;

  // If no rooms or users yet, show clean empty onboarding helper
  if (rooms.length === 0 || users.length === 0) {
    return (
      <div className="animate-fade-in glass-panel" style={{ padding: '3.5rem 2rem', textAlign: 'center', maxWidth: '700px', margin: '2rem auto' }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '16px',
          background: 'rgba(99, 102, 241, 0.15)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem auto',
          color: '#818cf8'
        }}>
          <Sliders size={32} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
          Data Masih Kosong
        </h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: '1.6' }}>
          Silakan buka <strong>Panel Pengelola (Admin)</strong> untuk menambahkan daftar lantai kantor, daftar anggota piket, dan jenis pekerjaan SOP.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            onClick={onGoToAdmin}
            className="btn btn-primary"
            style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem', fontWeight: 700 }}
          >
            <PlusCircle size={18} />
            Buka Panel Admin & Tambah Data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Banner Status Piket Senin with Live Clock */}
      <div className="glass-panel" style={{
        padding: '1.75rem',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.25rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
            <span style={{ background: '#6366f1', color: '#fff', fontSize: '0.8rem', fontWeight: 800, padding: '0.2rem 0.65rem', borderRadius: 'var(--radius-sm)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              PIKET HARI SENIN
            </span>
            
            {/* Live Realtime Clock Pill */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(0, 0, 0, 0.45)',
              padding: '0.25rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(6, 182, 212, 0.4)',
              color: '#38bdf8',
              fontSize: '0.85rem',
              fontWeight: 700
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 8px #38bdf8', animation: 'pulse 1.5s infinite' }} />
              <Clock size={14} />
              <span>{formattedTime} WIB</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>• {formattedDate}</span>
            </div>
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Form Absensi & Pelaksanaan Piket Mingguan
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Waktu pelaksanaan dicatat secara realtime. Unggah hingga <strong>maksimal 3 foto dokumentasi</strong> kebersihan.
          </p>
        </div>

        {/* Status progress box */}
        <div style={{
          padding: '1rem 1.5rem',
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          minWidth: '220px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status Piket Hari Ini:</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: progressPercent === 100 ? '#34d399' : '#818cf8' }}>
              {completedFloors}/{totalFloors} Selesai
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #10b981)', transition: 'width 0.4s ease' }} />
          </div>
        </div>
      </div>

      {/* SUCCESS TOAST */}
      {formSuccessMsg && (
        <div style={{
          padding: '1rem 1.25rem',
          background: 'var(--success-light)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          borderRadius: 'var(--radius-md)',
          color: '#34d399',
          fontSize: '0.95rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          boxShadow: '0 4px 16px rgba(16, 185, 129, 0.25)'
        }}>
          <Sparkles size={20} />
          {formSuccessMsg}
        </div>
      )}

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.75rem', alignItems: 'start' }}>
        
        {/* FORM PENGISIAN PIKET LENGKAP */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          
          <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Building2 size={22} color="#6366f1" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Form Input Bukti Piket Senin
              </h3>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Lengkapi isian di bawah ini setelah selesai membersihkan lantai/area Anda.
            </p>
          </div>

          {formErrorMsg && (
            <div style={{ padding: '0.75rem', background: 'var(--danger-light)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', color: '#f87171', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} />
              {formErrorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* 1. DROPDOWN PILIH LANTAI */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                1. Pilih Lantai / Area Piket
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="select-field"
                style={{ fontSize: '0.95rem', padding: '0.75rem', fontWeight: 600 }}
                required
              >
                {rooms.map(room => {
                  const schedule = schedules.find(s => s.room_id === room.id);
                  const isDone = schedule?.status === 'completed';
                  return (
                    <option key={room.id} value={room.id}>
                      {room.name} {isDone ? '✅ (Sudah Selesai)' : '⏳ (Belum Selesai)'}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* 2. JAM REALTIME SESUAI JAM LOKAL */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                2. Waktu Pelaksanaan Piket (Realtime Jam Lokal)
              </label>
              
              <div style={{
                padding: '0.85rem 1.15rem',
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.12) 0%, rgba(99, 102, 241, 0.12) 100%)',
                border: '1.5px solid rgba(6, 182, 212, 0.4)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'rgba(6, 182, 212, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#38bdf8'
                  }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                      {formattedTime} <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 600 }}>WIB</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {formattedDate}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.725rem',
                    fontWeight: 700,
                    color: '#34d399',
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    padding: '0.2rem 0.55rem',
                    borderRadius: 'var(--radius-full)'
                  }}>
                    ● LIVE OTOMATIS
                  </span>
                </div>
              </div>
            </div>

            {/* 3. NAMA PASANGAN (1-2 ORANG) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  3. Petugas / Nama Pasangan (1-2 Orang):
                </label>
                <span style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>
                  {selectedUserIds.length} petugas terpilih
                </span>
              </div>
              <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Otomatis disesuaikan dengan pasangan yang diatur oleh Admin untuk lantai ini.
              </p>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '0.5rem',
                maxHeight: '180px',
                overflowY: 'auto',
                padding: '0.6rem',
                background: 'rgba(0, 0, 0, 0.25)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                {users.filter(u => u.is_active).map(user => {
                  const isSelected = selectedUserIds.includes(user.id);
                  return (
                    <div
                      key={user.id}
                      onClick={() => toggleUser(user.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.55rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        background: isSelected ? 'var(--primary-light)' : 'rgba(255,255,255,0.03)',
                        border: isSelected ? '1.5px solid #6366f1' : '1px solid rgba(255,255,255,0.05)',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '4px',
                        background: isSelected ? '#6366f1' : 'transparent',
                        border: isSelected ? 'none' : '1.5px solid var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {isSelected && <Check size={12} color="#fff" />}
                      </div>
                      <span style={{
                        fontSize: '0.85rem',
                        color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                        fontWeight: isSelected ? 700 : 500,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {user.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. CHECKLIST PENGERJAAN TUGAS */}
            {tasks.length > 0 && (
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                  4. Checklist Pekerjaan yang Telah Dikerjakan
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {tasks.map(task => {
                    const isChecked = selectedTaskIds.includes(task.id);
                    return (
                      <button
                        type="button"
                        key={task.id}
                        onClick={() => toggleTask(task.id)}
                        style={{
                          padding: '0.35rem 0.75rem',
                          fontSize: '0.775rem',
                          borderRadius: 'var(--radius-full)',
                          border: isChecked ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                          background: isChecked ? 'var(--success-light)' : 'rgba(255,255,255,0.03)',
                          color: isChecked ? '#34d399' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontWeight: isChecked ? 600 : 400
                        }}
                      >
                        {isChecked ? <Check size={13} /> : '+ '}
                        {task.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. UPLOAD FOTO BUKTI DOKUMENTASI (MAKSIMAL 3 FOTO) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  5. Foto Bukti Kebersihan Hari Senin
                </label>
                <span style={{ fontSize: '0.75rem', color: photoUrls.length === 3 ? '#34d399' : '#818cf8', fontWeight: 600 }}>
                  ({photoUrls.length}/3 Foto Terunggah)
                </span>
              </div>

              {/* Grid of up to 3 photos + upload button */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                
                {/* Render uploaded photo cards */}
                {photoUrls.map((url, idx) => (
                  <div key={idx} style={{
                    width: '110px',
                    height: '90px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '2px solid #10b981',
                    position: 'relative',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                  }}>
                    <img src={url} alt={`Bukti ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: 'rgba(239, 68, 68, 0.9)',
                        border: 'none',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.5)'
                      }}
                      title="Hapus foto ini"
                    >
                      <Trash2 size={12} />
                    </button>
                    <span style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '4px',
                      background: 'rgba(0,0,0,0.75)',
                      color: '#34d399',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      padding: '0.05rem 0.35rem',
                      borderRadius: '3px'
                    }}>
                      Foto #{idx + 1}
                    </span>
                  </div>
                ))}

                {/* Upload Action Button (Enabled if < 3 photos) */}
                {photoUrls.length < 3 && (
                  <label style={{
                    flex: photoUrls.length === 0 ? 1 : 'none',
                    minWidth: photoUrls.length === 0 ? 'auto' : '120px',
                    height: '90px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem',
                    padding: '0.65rem 1rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1.5px dashed rgba(99, 102, 241, 0.4)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    transition: 'all 0.2s'
                  }}>
                    <Camera size={20} color="#818cf8" />
                    <span>{photoUrls.length === 0 ? 'Ambil Foto / Pilih File Kamera (Maks 3)' : '+ Tambah Foto'}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      Sisa {3 - photoUrls.length} slot foto
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}

              </div>
            </div>

            {/* 6. CATATAN TAMBAHAN */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                6. Catatan / Keterangan SOP (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: Sudah dipel bersih dan tempat sampah sudah dibuang."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
              />
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-success"
              style={{
                padding: '0.9rem 1.5rem',
                fontSize: '1rem',
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)',
                marginTop: '0.5rem'
              }}
            >
              <Send size={18} />
              {isSubmitting ? 'Mengirim Bukti Piket...' : `Kirim Bukti Piket (${photoUrls.length} Foto • ${formattedTime} WIB)`}
            </button>

          </form>

        </div>

        {/* STATUS LANTAI & PASANGAN BERTUGAS HARI SENIN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={18} color="#06b6d4" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Status Piket Senin per Lantai
                </h3>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {rooms.length} Area Kantor
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Setiap lantai dipegang oleh pasangan petugas (1-2 orang). Jam pelaksanaan: <strong>10:00-11:30</strong> & <strong>22:00-23:30 WIB</strong>.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {rooms.map(room => {
              const schedule = schedules.find(s => s.room_id === room.id);
              const isCompleted = schedule?.status === 'completed';
              const assignedUsers = users.filter(u => schedule?.user_ids?.includes(u.id));
              const latestAttendance = attendances.find(a => a.room_id === room.id);
              const roomPhotos = latestAttendance?.photo_urls || (latestAttendance?.photo_url ? [latestAttendance.photo_url] : []);

              return (
                <div
                  key={room.id}
                  className="glass-panel"
                  style={{
                    padding: '1.15rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    borderLeft: isCompleted ? '4px solid #10b981' : '4px solid #f59e0b',
                    background: isCompleted ? 'rgba(16, 185, 129, 0.05)' : 'rgba(17, 24, 39, 0.75)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: isCompleted ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isCompleted ? '#34d399' : '#fbbf24'
                    }}>
                      {isCompleted ? <CheckCircle2 size={22} /> : <Clock size={22} />}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {room.name}
                        </h4>
                        <span className={isCompleted ? 'badge badge-success' : 'badge badge-warning'} style={{ fontSize: '0.65rem' }}>
                          {isCompleted ? 'SELESAI' : 'MENUNGGU'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pasangan Petugas:</span>
                        {assignedUsers.length > 0 ? (
                          assignedUsers.map(u => (
                            <span key={u.id} style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              color: '#cbd5e1',
                              background: 'rgba(255,255,255,0.06)',
                              padding: '0.15rem 0.55rem',
                              borderRadius: 'var(--radius-full)',
                              border: '1px solid var(--border-subtle)'
                            }}>
                              👤 {u.name}
                            </span>
                          ))
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#f87171' }}>Belum diatur admin</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    {isCompleted && roomPhotos.length > 0 ? (
                      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                        {roomPhotos.map((pUrl, pIdx) => (
                          <div key={pIdx} style={{
                            width: roomPhotos.length === 1 ? '54px' : '36px',
                            height: '36px',
                            borderRadius: 'var(--radius-sm)',
                            overflow: 'hidden',
                            border: '1.5px solid #10b981'
                          }} title={`Bukti Foto #${pIdx + 1} Terverifikasi`}>
                            <img src={pUrl} alt="Bukti" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedRoomId(room.id)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                      >
                        Pilih Lantai Ini
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
}

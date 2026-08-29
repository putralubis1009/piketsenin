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
  const [selectedShift, setSelectedShift] = useState('auto'); // 'auto', 'siang', 'malam'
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

  // When room changes, pre-select the first assigned user who hasn't submitted yet
  useEffect(() => {
    if (selectedRoomId) {
      const schedule = schedules.find(s => s.room_id === selectedRoomId);
      const roomAttendances = attendances.filter(a => a.room_id === selectedRoomId);
      const submittedUserIds = [...new Set(roomAttendances.flatMap(a => a.user_ids || []))];
      
      const assigned = schedule?.user_ids || [];
      const pendingUsers = assigned.filter(uid => !submittedUserIds.includes(uid));

      if (pendingUsers.length > 0) {
        setSelectedUserIds([pendingUsers[0]]);
      } else if (assigned.length > 0) {
        setSelectedUserIds([assigned[0]]);
      } else {
        setSelectedUserIds([]);
      }

      // Default tasks
      setSelectedTaskIds(tasks.map(t => t.id));
    }
  }, [selectedRoomId, schedules, tasks]);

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
        // Unselecting allows empty or switching
        setSelectedUserIds([]);
      } else {
        setSelectedUserIds(selectedUserIds.filter(id => id !== userId));
      }
    } else {
      // Allow selecting 1 or 2 persons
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
    let text = '0% (Belum Piket)';
    let status = 'pending';

    if (completedCount === 0) {
      percent = 0;
      text = '0% MENUNGGU';
      status = 'pending';
    } else if (completedCount < totalCount) {
      // 1 out of 2 users
      percent = Math.round((completedCount / totalCount) * 100);
      text = `${percent}% PROGRES (${completedCount}/${totalCount} Petugas)`;
      status = 'in_progress';
    } else {
      // All completed
      percent = 100;
      text = `100% SELESAI (${completedCount}/${totalCount} Petugas)`;
      status = 'completed';
    }

    return { percent, text, status, completedCount, totalCount, submittedUserIds };
  };

  // Submit Attendance
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedRoomId) {
      setFormErrorMsg('Harap pilih lantai piket!');
      return;
    }
    if (selectedUserIds.length === 0) {
      setFormErrorMsg('Harap centang nama petugas yang sedang piket saat ini!');
      return;
    }
    if (selectedTaskIds.length === 0) {
      setFormErrorMsg('Harap pilih minimal 1 jenis pekerjaan yang dikerjakan!');
      return;
    }

    setIsSubmitting(true);
    setFormErrorMsg('');

    setTimeout(() => {
      const matchedSchedule = schedules.find(s => s.room_id === selectedRoomId);
      const room = rooms.find(r => r.id === selectedRoomId);
      const submissionTime = new Date();
      
      let shiftLabel = '';
      if (selectedShift === 'siang') {
        shiftLabel = 'Shift Siang (10:00 - 11:30 WIB)';
      } else if (selectedShift === 'malam') {
        shiftLabel = 'Shift Malam (22:00 - 23:30 WIB)';
      } else {
        const hour = submissionTime.getHours();
        shiftLabel = (hour >= 18 || hour < 4) ? 'Shift Malam' : 'Shift Siang';
      }

      const recordedTimeStr = `${submissionTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB (${shiftLabel})`;

      const newRecord = {
        id: `att-${Date.now()}`,
        schedule_id: matchedSchedule?.id || null,
        room_id: selectedRoomId,
        user_ids: selectedUserIds,
        task_ids: selectedTaskIds,
        shift: recordedTimeStr,
        timestamp: submissionTime.toISOString(),
        photo_url: photoUrls[0] || '',
        photo_urls: photoUrls,
        notes: notes || `Piket ${room?.name || 'Lantai'} dikerjakan pada ${recordedTimeStr}.`,
        status: 'verified'
      };

      onAddAttendance(newRecord);

      // Check new floor progress
      const assignedUserIds = matchedSchedule?.user_ids || [];
      const pastAttendances = attendances.filter(a => a.room_id === selectedRoomId);
      const updatedUserIds = [...new Set([...pastAttendances.flatMap(a => a.user_ids || []), ...selectedUserIds])];
      const completedAssigned = assignedUserIds.filter(uid => updatedUserIds.includes(uid));
      const isNowFullCompleted = completedAssigned.length >= assignedUserIds.length;
      const progressPercent = assignedUserIds.length > 0 ? Math.round((completedAssigned.length / assignedUserIds.length) * 100) : 100;

      // Trigger Confetti
      confetti({
        particleCount: isNowFullCompleted ? 120 : 60,
        spread: 70,
        origin: { y: 0.6 }
      });

      // Trigger Telegram Webhook Notification in background
      const petugasNames = users.filter(u => selectedUserIds.includes(u.id)).map(u => u.name);
      const taskNames = tasks.filter(t => selectedTaskIds.includes(t.id)).map(t => t.name);
      
      const progressNote = isNowFullCompleted 
        ? `✅ Progres Lantai: 100% Selesai Lengkap (${completedAssigned.length}/${assignedUserIds.length} Petugas)` 
        : `⏳ Progres Lantai: ${progressPercent}% (${completedAssigned.length}/${assignedUserIds.length} Petugas)`;

      sendPiketNotificationToWebhook({
        room_name: `${room?.name} [${progressPercent}%]`,
        petugas_names: petugasNames,
        task_names: taskNames,
        shift: `${recordedTimeStr} • ${progressNote}`,
        timestamp: submissionTime.toISOString(),
        notes: notes ? `${notes} (${progressNote})` : progressNote,
        photo_urls: photoUrls
      }).catch(err => console.log('Webhook notify error:', err));

      setIsSubmitting(false);
      setFormSuccessMsg(`🎉 Laporan piket ${petugasNames.join(', ')} untuk "${room?.name}" berhasil dikirim! Status lantai: ${progressPercent}%.`);
      setNotes('');
      setPhotoUrls([]);
      setTimeout(() => setFormSuccessMsg(''), 6000);
    }, 400);
  };

  // Calculate Overall Building Progress
  const totalFloors = rooms.length;
  let totalFloorProgressSum = 0;
  rooms.forEach(r => {
    totalFloorProgressSum += getFloorProgress(r.id).percent;
  });
  const overallBuildingPercent = totalFloors > 0 ? Math.round(totalFloorProgressSum / totalFloors) : 0;
  const fullyCompletedFloors = rooms.filter(r => getFloorProgress(r.id).percent === 100).length;

  // If no rooms or users yet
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
          Silakan buka <strong>Panel Pengelola (Admin)</strong> untuk menambahkan daftar lantai kantor dan anggota piket.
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

  const currentRoomProgress = getFloorProgress(selectedRoomId);
  const currentSchedule = schedules.find(s => s.room_id === selectedRoomId);
  const currentAssignedUsers = users.filter(u => currentSchedule?.user_ids?.includes(u.id));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* TOP STATUS BANNER WITH REALTIME CLOCK & OVERALL PROGRESS */}
      <div className="glass-panel" style={{
        padding: '1.5rem',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.25rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
            <span style={{ background: '#6366f1', color: '#fff', fontSize: '0.75rem', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-sm)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              PIKET HARI SENIN
            </span>
            
            {/* Live Realtime Clock Pill */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(0, 0, 0, 0.5)',
              padding: '0.2rem 0.65rem',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(6, 182, 212, 0.4)',
              color: '#38bdf8',
              fontSize: '0.8rem',
              fontWeight: 700
            }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }} />
              <Clock size={13} />
              <span>{formattedTime} WIB</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>• {formattedDate}</span>
            </div>
          </div>

          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em' }}>
            Form Absensi & Pelaksanaan Piket Mingguan
          </h2>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            Mendukung shift terpisah: Petugas dapat mengisi masing-masing per shift (Progres 50% hingga 100%).
          </p>
        </div>

        {/* Overall Building Progress Box */}
        <div style={{
          padding: '0.85rem 1.25rem',
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(10px)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          minWidth: '210px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.775rem', color: 'var(--text-secondary)' }}>Progres Total Gedung:</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: overallBuildingPercent === 100 ? '#34d399' : '#818cf8' }}>
              {overallBuildingPercent}% ({fullyCompletedFloors}/{totalFloors} Lantai)
            </span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
            <div style={{ width: `${overallBuildingPercent}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #10b981)', transition: 'width 0.4s ease' }} />
          </div>
        </div>
      </div>

      {/* SUCCESS TOAST */}
      {formSuccessMsg && (
        <div style={{
          padding: '0.9rem 1.25rem',
          background: 'var(--success-light)',
          border: '1px solid rgba(16, 185, 129, 0.4)',
          borderRadius: 'var(--radius-md)',
          color: '#34d399',
          fontSize: '0.9rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          boxShadow: '0 4px 16px rgba(16, 185, 129, 0.25)'
        }}>
          <Sparkles size={18} />
          {formSuccessMsg}
        </div>
      )}

      {/* MAIN TWO-COLUMN LAYOUT */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* FORM PENGISIAN PIKET */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          
          <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Building2 size={20} color="#6366f1" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Form Input Bukti Piket
                </h3>
              </div>

              {/* Current Floor Progress Badge */}
              <span style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2rem 0.65rem',
                borderRadius: 'var(--radius-full)',
                background: currentRoomProgress.percent === 100 ? 'rgba(16, 185, 129, 0.2)' : (currentRoomProgress.percent > 0 ? 'rgba(6, 182, 212, 0.2)' : 'rgba(245, 158, 11, 0.2)'),
                color: currentRoomProgress.percent === 100 ? '#34d399' : (currentRoomProgress.percent > 0 ? '#38bdf8' : '#fbbf24'),
                border: currentRoomProgress.percent === 100 ? '1px solid #10b981' : (currentRoomProgress.percent > 0 ? '1px solid #06b6d4' : '1px solid #f59e0b')
              }}>
                Progres Lantai: {currentRoomProgress.percent}%
              </span>
            </div>
          </div>

          {formErrorMsg && (
            <div style={{ padding: '0.75rem', background: 'var(--danger-light)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', color: '#f87171', fontSize: '0.825rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={15} />
              {formErrorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            
            {/* 1. DROPDOWN PILIH LANTAI */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                1. Pilih Lantai / Area Piket:
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="select-field"
                style={{ fontSize: '0.9rem', padding: '0.7rem', fontWeight: 600 }}
                required
              >
                {rooms.map(room => {
                  const prog = getFloorProgress(room.id);
                  let label = `⏳ (0%)`;
                  if (prog.percent === 100) label = `✅ (100% Selesai)`;
                  else if (prog.percent > 0) label = `⚡ (${prog.percent}% Selesai)`;

                  return (
                    <option key={room.id} value={room.id}>
                      {room.name} — {label}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* 2. PILIH PETUGAS YANG PIKET SAAT INI (1 ORANG / 2 ORANG) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  2. Petugas yang Mengisi Laporan Saat Ini:
                </label>
                <span style={{ fontSize: '0.75rem', color: selectedUserIds.length > 0 ? '#34d399' : '#f87171', fontWeight: 600 }}>
                  {selectedUserIds.length} petugas dicentang
                </span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.45rem' }}>
                💡 <em>Centang nama Anda sendiri jika piket beda shift (progres lantai bertambah 50%).</em>
              </p>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))',
                gap: '0.5rem',
                padding: '0.6rem',
                background: 'rgba(0, 0, 0, 0.25)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-subtle)'
              }}>
                {currentAssignedUsers.length > 0 ? (
                  currentAssignedUsers.map(user => {
                    const isSelected = selectedUserIds.includes(user.id);
                    const alreadySubmittedToday = currentRoomProgress.submittedUserIds.includes(user.id);

                    return (
                      <div
                        key={user.id}
                        onClick={() => toggleUser(user.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 0.65rem',
                          borderRadius: 'var(--radius-sm)',
                          background: isSelected ? 'var(--primary-light)' : 'rgba(255,255,255,0.03)',
                          border: isSelected ? '1.5px solid #6366f1' : '1px solid rgba(255,255,255,0.06)',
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
                        <div style={{ overflow: 'hidden' }}>
                          <div style={{
                            fontSize: '0.85rem',
                            color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                            fontWeight: isSelected ? 700 : 500,
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden'
                          }}>
                            {user.name}
                          </div>
                          {alreadySubmittedToday && (
                            <span style={{ fontSize: '0.65rem', color: '#34d399', fontWeight: 600 }}>
                              ✓ Sudah kirim
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  users.filter(u => u.is_active).map(user => {
                    const isSelected = selectedUserIds.includes(user.id);
                    return (
                      <div
                        key={user.id}
                        onClick={() => toggleUser(user.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.45rem 0.6rem',
                          borderRadius: 'var(--radius-sm)',
                          background: isSelected ? 'var(--primary-light)' : 'rgba(255,255,255,0.03)',
                          border: isSelected ? '1.5px solid #6366f1' : '1px solid rgba(255,255,255,0.06)',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ width: '16px', height: '16px', borderRadius: '3px', background: isSelected ? '#6366f1' : 'transparent', border: isSelected ? 'none' : '1.5px solid var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {isSelected && <Check size={11} color="#fff" />}
                        </div>
                        <span style={{ fontSize: '0.8rem', color: isSelected ? '#fff' : 'var(--text-secondary)' }}>{user.name}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 3. WAKTU & SHIFT PELAKSANAAN */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                3. Waktu & Shift Pelaksanaan:
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.45rem', marginBottom: '0.6rem' }}>
                <button
                  type="button"
                  onClick={() => setSelectedShift('auto')}
                  style={{
                    padding: '0.45rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: selectedShift === 'auto' ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255,255,255,0.03)',
                    border: selectedShift === 'auto' ? '1.5px solid #06b6d4' : '1px solid var(--border-subtle)',
                    color: selectedShift === 'auto' ? '#38bdf8' : 'var(--text-secondary)',
                    fontSize: '0.775rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Clock size={13} /> Otomatis Live
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedShift('siang')}
                  style={{
                    padding: '0.45rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: selectedShift === 'siang' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.03)',
                    border: selectedShift === 'siang' ? '1.5px solid #f59e0b' : '1px solid var(--border-subtle)',
                    color: selectedShift === 'siang' ? '#fbbf24' : 'var(--text-secondary)',
                    fontSize: '0.775rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Sun size={13} /> Shift Siang (10:00-11:30)
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedShift('malam')}
                  style={{
                    padding: '0.45rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: selectedShift === 'malam' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.03)',
                    border: selectedShift === 'malam' ? '1.5px solid #6366f1' : '1px solid var(--border-subtle)',
                    color: selectedShift === 'malam' ? '#818cf8' : 'var(--text-secondary)',
                    fontSize: '0.775rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.35rem'
                  }}
                >
                  <Moon size={13} /> Shift Malam (22:00-23:30)
                </button>
              </div>

              <div style={{
                padding: '0.65rem 0.9rem',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={16} color="#38bdf8" />
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff', fontFamily: 'monospace' }}>
                    {formattedTime} WIB
                  </span>
                </div>
                <span style={{ fontSize: '0.725rem', color: '#34d399', fontWeight: 600 }}>
                  ● LIVE JAM LOKAL
                </span>
              </div>
            </div>

            {/* 4. CHECKLIST TUGAS YANG DIKERJAKAN */}
            {tasks.length > 0 && (
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  4. Checklist Pekerjaan yang Dikerjakan Saat Ini:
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
                          padding: '0.4rem 0.8rem',
                          fontSize: '0.8rem',
                          borderRadius: 'var(--radius-full)',
                          border: isChecked ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                          background: isChecked ? 'var(--success-light)' : 'rgba(255,255,255,0.03)',
                          color: isChecked ? '#34d399' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontWeight: isChecked ? 700 : 400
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

            {/* 5. UPLOAD FOTO BUKTI (MAKSIMAL 3 FOTO) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  5. Foto Bukti Kebersihan:
                </label>
                <span style={{ fontSize: '0.75rem', color: photoUrls.length === 3 ? '#34d399' : '#818cf8', fontWeight: 600 }}>
                  ({photoUrls.length}/3 Foto Terunggah)
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {photoUrls.map((url, idx) => (
                  <div key={idx} style={{
                    width: '100px',
                    height: '80px',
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
                        top: '3px',
                        right: '3px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: 'rgba(239, 68, 68, 0.9)',
                        border: 'none',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                      title="Hapus foto ini"
                    >
                      <Trash2 size={11} />
                    </button>
                    <span style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '3px',
                      background: 'rgba(0,0,0,0.75)',
                      color: '#34d399',
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      padding: '0.05rem 0.3rem',
                      borderRadius: '3px'
                    }}>
                      Foto #{idx + 1}
                    </span>
                  </div>
                ))}

                {photoUrls.length < 3 && (
                  <label style={{
                    flex: photoUrls.length === 0 ? 1 : 'none',
                    minWidth: photoUrls.length === 0 ? 'auto' : '110px',
                    height: '80px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.25rem',
                    padding: '0.5rem 0.75rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1.5px dashed rgba(99, 102, 241, 0.4)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 600
                  }}>
                    <Camera size={18} color="#818cf8" />
                    <span>{photoUrls.length === 0 ? 'Ambil Foto (Maks 3)' : '+ Tambah Foto'}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      Sisa {3 - photoUrls.length} slot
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
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                6. Catatan Tambahan (Opsional):
              </label>
              <input
                type="text"
                placeholder="Contoh: Sapu pagi selesai, malam dilanjutkan pengepelan."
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
                padding: '0.85rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)',
                marginTop: '0.4rem'
              }}
            >
              <Send size={16} />
              {isSubmitting ? 'Mengirim Laporan...' : `Kirim Laporan Piket (${selectedUserIds.length} Petugas • ${photoUrls.length} Foto)`}
            </button>

          </form>

        </div>

        {/* DAFTAR STATUS PER LANTAI (PROGRES 0%, 50%, 100%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Layers size={18} color="#06b6d4" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Status Progres Piket Hari Ini
                </h3>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {rooms.length} Area Kantor
              </span>
            </div>
            <p style={{ fontSize: '0.775rem', color: 'var(--text-secondary)' }}>
              Jika lantai dipegang 2 orang beda shift: 1 orang piket = <strong>50%</strong>, kedua orang piket = <strong>100% Selesai</strong>.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {rooms.map(room => {
              const prog = getFloorProgress(room.id);
              const schedule = schedules.find(s => s.room_id === room.id);
              const assignedUsers = users.filter(u => schedule?.user_ids?.includes(u.id));
              const roomAttendances = attendances.filter(a => a.room_id === room.id);

              let borderColor = '#f59e0b';
              let badgeClass = 'badge badge-warning';
              let statusText = '0% MENUNGGU';

              if (prog.percent === 100) {
                borderColor = '#10b981';
                badgeClass = 'badge badge-success';
                statusText = '100% SELESAI';
              } else if (prog.percent > 0) {
                borderColor = '#06b6d4';
                badgeClass = 'badge badge-primary';
                statusText = `${prog.percent}% PROGRES`;
              }

              return (
                <div
                  key={room.id}
                  className="glass-panel"
                  style={{
                    padding: '1.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    borderLeft: `4px solid ${borderColor}`,
                    background: prog.percent === 100 ? 'rgba(16, 185, 129, 0.05)' : (prog.percent > 0 ? 'rgba(6, 182, 212, 0.05)' : 'rgba(17, 24, 39, 0.75)')
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: prog.percent === 100 ? 'rgba(16, 185, 129, 0.2)' : (prog.percent > 0 ? 'rgba(6, 182, 212, 0.2)' : 'rgba(245, 158, 11, 0.2)'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: borderColor
                      }}>
                        {prog.percent === 100 ? <CheckCircle2 size={20} /> : <Clock size={20} />}
                      </div>

                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {room.name}
                        </h4>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          Lantai {room.floor} • Shift 10:00-11:30 & 22:00-23:30 WIB
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={badgeClass} style={{ fontSize: '0.7rem', fontWeight: 800 }}>
                        {statusText}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar per Floor */}
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${prog.percent}%`,
                      height: '100%',
                      background: prog.percent === 100 ? '#10b981' : (prog.percent > 0 ? '#06b6d4' : 'transparent'),
                      transition: 'width 0.4s ease'
                    }} />
                  </div>

                  {/* Individual Assigned Members Status */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {assignedUsers.map(u => {
                        const hasSubmitted = prog.submittedUserIds.includes(u.id);
                        return (
                          <span
                            key={u.id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.725rem',
                              fontWeight: 600,
                              color: hasSubmitted ? '#34d399' : '#cbd5e1',
                              background: hasSubmitted ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255,255,255,0.05)',
                              border: hasSubmitted ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid var(--border-subtle)',
                              padding: '0.15rem 0.5rem',
                              borderRadius: 'var(--radius-full)'
                            }}
                          >
                            {hasSubmitted ? '✅' : '⏳'} {u.name}
                          </span>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      className="btn btn-secondary"
                      style={{ padding: '0.3rem 0.65rem', fontSize: '0.725rem' }}
                    >
                      Pilih Lantai Ini
                    </button>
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

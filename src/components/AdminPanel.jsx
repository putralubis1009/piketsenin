import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  ListTodo, 
  RefreshCw, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Sparkles, 
  Sliders, 
  Clock, 
  CheckCircle2, 
  RotateCcw, 
  UserCheck, 
  ArrowRightLeft,
  UserPlus,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  ShieldAlert,
  LogOut,
  Send,
  Code2,
  Copy,
  ExternalLink,
  Bot
} from 'lucide-react';
import { rotateMondaySchedules, generateMondayRollingSchedules } from '../utils/scheduleRolling';
import { verifyAdminPassword, isUserAdminAuthenticated, setAdminAuthenticated, clearAdminAuthentication } from '../utils/auth';
import { getWebhookUrl, saveWebhookUrl } from '../utils/storage';
import { sendTestNotification } from '../utils/webhook';
import {
  addRoomCloud,
  updateRoomCloud,
  deleteRoomCloud,
  addUserCloud,
  deleteUserCloud,
  addTaskCloud,
  updateTaskCloud,
  deleteTaskCloud,
  saveSchedulesCloud
} from '../utils/insforge';

export default function AdminPanel({ 
  rooms, 
  setRooms, 
  tasks, 
  setTasks, 
  users, 
  setUsers, 
  schedules, 
  setSchedules, 
  attendances, 
  setAttendances, 
  onResetToEmpty 
}) {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => isUserAdminAuthenticated());
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const [adminTab, setAdminTab] = useState(() => rooms.length === 0 ? 'rooms' : 'floor-pairs');
  const [toastMsg, setToastMsg] = useState('');

  // --- STATE FOR WEBHOOK TELEGRAM ---
  const [webhookInput, setWebhookInput] = useState(() => getWebhookUrl());
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // --- STATE FOR ROOMS CRUD ---
  const [roomNameInput, setRoomNameInput] = useState('');
  const [roomFloorInput, setRoomFloorInput] = useState('1');
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [editRoomData, setEditRoomData] = useState({ name: '', floor: '1' });

  // --- STATE FOR TASKS CRUD ---
  const [taskNameInput, setTaskNameInput] = useState('');
  const [taskCategoryInput, setTaskCategoryInput] = useState('Lantai');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTaskData, setEditTaskData] = useState({ name: '', category: 'Lantai' });

  // --- STATE FOR MEMBER CRUD ---
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('anggota');

  // --- STATE FOR PAIR ASSIGNMENT EDIT ---
  const [editingScheduleRoomId, setEditingScheduleRoomId] = useState(null);
  const [pairSelectedUserIds, setPairSelectedUserIds] = useState([]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4500);
  };

  // Handle Password Verification
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setAuthError('Harap masukkan kata sandi admin!');
      return;
    }

    setIsVerifying(true);
    setAuthError('');

    const isValid = await verifyAdminPassword(passwordInput.trim());

    if (isValid) {
      setAdminAuthenticated();
      setIsAuthenticated(true);
      setPasswordInput('');
      setAuthError('');
      showToast('🔓 Akses Admin Terbuka!');
    } else {
      setAuthError('Kata sandi admin salah! Akses ditolak.');
    }
    setIsVerifying(false);
  };

  const handleLogout = () => {
    clearAdminAuthentication();
    setIsAuthenticated(false);
    setPasswordInput('');
    setAuthError('');
  };

  // ===========================================================================
  // PASSWORD LOCK SCREEN (Jika Belum Terautentikasi)
  // ===========================================================================
  if (!isAuthenticated) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', padding: '1rem' }}>
        <div className="glass-panel" style={{
          width: '100%',
          maxWidth: '440px',
          padding: '2.5rem 2rem',
          textAlign: 'center',
          border: '1.5px solid rgba(99, 102, 241, 0.35)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
        }}>
          
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(6, 182, 212, 0.2) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            color: '#818cf8',
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)'
          }}>
            <Lock size={32} />
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>
            Akses Panel Pengelola (Admin)
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.75rem', lineHeight: '1.5' }}>
            Halaman ini dilindungi kata sandi khusus. Masukkan kata sandi admin untuk mengelola lantai, anggota, dan tugas.
          </p>

          {authError && (
            <div style={{
              padding: '0.75rem 1rem',
              background: 'var(--danger-light)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: 'var(--radius-md)',
              color: '#f87171',
              fontSize: '0.85rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '1.25rem'
            }}>
              <ShieldAlert size={16} />
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan kata sandi admin..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="input-field"
                style={{ paddingRight: '2.75rem', fontSize: '0.95rem' }}
                autoFocus
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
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
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="btn btn-primary"
              style={{
                padding: '0.85rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)'
              }}
            >
              <KeyRound size={17} />
              {isVerifying ? 'Memverifikasi...' : 'Buka Panel Admin'}
            </button>
          </form>

        </div>
      </div>
    );
  }

  // ===========================================================================
  // 1. HANDLERS: ATUR ANGGOTA PER LANTAI (PASANGAN 1-2 ORANG)
  // ===========================================================================
  const handleStartEditPair = (roomId) => {
    setEditingScheduleRoomId(roomId);
    const existingSchedule = schedules.find(s => s.room_id === roomId);
    setPairSelectedUserIds(existingSchedule ? [...existingSchedule.user_ids] : []);
  };

  const togglePairUser = (userId) => {
    if (pairSelectedUserIds.includes(userId)) {
      setPairSelectedUserIds(pairSelectedUserIds.filter(id => id !== userId));
    } else {
      if (pairSelectedUserIds.length >= 2) {
        setPairSelectedUserIds([pairSelectedUserIds[1], userId]);
      } else {
        setPairSelectedUserIds([...pairSelectedUserIds, userId]);
      }
    }
  };

  const handleSavePairAssignment = (roomId) => {
    if (pairSelectedUserIds.length === 0) {
      alert('Pilih minimal 1 anggota untuk lantai ini!');
      return;
    }

    let updatedSchedules;
    const existingIndex = schedules.findIndex(s => s.room_id === roomId);
    if (existingIndex >= 0) {
      updatedSchedules = [...schedules];
      updatedSchedules[existingIndex] = {
        ...updatedSchedules[existingIndex],
        user_ids: pairSelectedUserIds,
        shift: '10:00 - 11:30 & 22:00 - 23:30 WIB'
      };
      setSchedules(updatedSchedules);
    } else {
      updatedSchedules = [
        ...schedules,
        {
          id: `s-senin-${roomId}`,
          day: 'senin',
          room_id: roomId,
          user_ids: pairSelectedUserIds,
          task_ids: tasks.map(t => t.id),
          shift: '10:00 - 11:30 & 22:00 - 23:30 WIB',
          status: 'pending'
        }
      ];
      setSchedules(updatedSchedules);
    }

    saveSchedulesCloud(updatedSchedules).catch(err => console.error('Cloud save schedules error:', err));
    setEditingScheduleRoomId(null);
    showToast('✓ Pasangan petugas lantai berhasil disimpan!');
  };

  // ===========================================================================
  // 2. HANDLERS: ROLINGAN OTOMATIS SENIN
  // ===========================================================================
  const handleRotateNextMonday = () => {
    if (schedules.length <= 1) {
      alert('Dibutuhkan minimal 2 lantai untuk melakukan rotasi rolingan!');
      return;
    }
    const rotated = rotateMondaySchedules(schedules, rooms);
    setSchedules(rotated);
    saveSchedulesCloud(rotated).catch(err => console.error('Cloud save schedules error:', err));
    showToast('🔄 Berhasil merotasi pasangan piket ke lantai berikutnya untuk Senin depan!');
  };

  const handleAutoGenerateRolling = () => {
    const activeUsers = users.filter(u => u.is_active);
    if (activeUsers.length === 0) {
      alert('Belum ada anggota aktif! Tambahkan anggota terlebih dahulu.');
      return;
    }
    if (rooms.length === 0) {
      alert('Belum ada lantai terdaftar! Tambahkan lantai terlebih dahulu.');
      return;
    }

    const generated = generateMondayRollingSchedules(users, rooms, tasks, {
      membersPerRoom: 2,
      shiftTime: '10:00 - 11:30 & 22:00 - 23:30 WIB'
    });

    setSchedules(generated);
    saveSchedulesCloud(generated).catch(err => console.error('Cloud save schedules error:', err));
    showToast(`⚡ Berhasil generate jadwal rolingan untuk ${rooms.length} lantai dan ${activeUsers.length} anggota!`);
  };

  // ===========================================================================
  // 3. HANDLERS: LANTAI PIKET CRUD
  // ===========================================================================
  const handleAddRoom = (e) => {
    e.preventDefault();
    if (!roomNameInput.trim()) return;

    const newRoom = {
      id: `r-${Date.now()}`,
      name: roomNameInput.trim(),
      floor: roomFloorInput.trim() || '1',
      description: `Area ${roomNameInput.trim()}`,
      is_active: true
    };

    setRooms([...rooms, newRoom]);

    const availableUsers = users.filter(u => u.is_active);
    const updatedSchedules = [
      ...schedules,
      {
        id: `s-senin-${newRoom.id}`,
        day: 'senin',
        room_id: newRoom.id,
        user_ids: availableUsers.slice(0, 2).map(u => u.id),
        task_ids: tasks.map(t => t.id),
        shift: '10:00 - 11:30 & 22:00 - 23:30 WIB',
        status: 'pending'
      }
    ];
    setSchedules(updatedSchedules);

    // Sync to InsForge Cloud
    addRoomCloud(newRoom).catch(err => console.error('Cloud add room error:', err));
    saveSchedulesCloud(updatedSchedules).catch(err => console.error('Cloud save schedules error:', err));

    setRoomNameInput('');
    showToast(`✓ Lantai "${newRoom.name}" berhasil ditambahkan!`);
  };

  const handleSaveEditRoom = (e) => {
    e.preventDefault();
    const updatedRooms = rooms.map(r => r.id === editingRoomId ? { ...r, name: editRoomData.name, floor: editRoomData.floor } : r);
    setRooms(updatedRooms);
    
    // Sync to InsForge Cloud
    updateRoomCloud({ id: editingRoomId, name: editRoomData.name, floor: editRoomData.floor }).catch(err => console.error('Cloud edit room error:', err));

    setEditingRoomId(null);
    showToast('✓ Data lantai diperbarui!');
  };

  const handleDeleteRoom = (roomId, roomName) => {
    if (window.confirm(`Hapus lantai "${roomName}"?`)) {
      setRooms(rooms.filter(r => r.id !== roomId));
      setSchedules(schedules.filter(s => s.room_id !== roomId));
      
      // Sync to InsForge Cloud
      deleteRoomCloud(roomId).catch(err => console.error('Cloud delete room error:', err));
      showToast(`✓ Lantai "${roomName}" berhasil dihapus.`);
    }
  };

  // ===========================================================================
  // 4. HANDLERS: PENGERJAAN SOP CRUD
  // ===========================================================================
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskNameInput.trim()) return;

    const newTask = {
      id: `t-${Date.now()}`,
      name: taskNameInput.trim(),
      category: taskCategoryInput,
      points: 10,
      is_active: true
    };
    setTasks([...tasks, newTask]);
    
    // Sync to InsForge Cloud
    addTaskCloud(newTask).catch(err => console.error('Cloud add task error:', err));

    setTaskNameInput('');
    showToast(`✓ Pekerjaan "${newTask.name}" berhasil ditambahkan!`);
  };

  const handleSaveEditTask = (e) => {
    e.preventDefault();
    setTasks(tasks.map(t => t.id === editingTaskId ? { ...t, name: editTaskData.name, category: editTaskData.category } : t));
    
    // Sync to InsForge Cloud
    updateTaskCloud({ id: editingTaskId, name: editTaskData.name, category: editTaskData.category }).catch(err => console.error('Cloud edit task error:', err));

    setEditingTaskId(null);
    showToast('✓ Pekerjaan diperbarui!');
  };

  const handleDeleteTask = (taskId, taskName) => {
    if (window.confirm(`Hapus pekerjaan "${taskName}"?`)) {
      setTasks(tasks.filter(t => t.id !== taskId));
      
      // Sync to InsForge Cloud
      deleteTaskCloud(taskId).catch(err => console.error('Cloud delete task error:', err));
      showToast(`✓ Pekerjaan "${taskName}" berhasil dihapus.`);
    }
  };

  // ===========================================================================
  // 5. HANDLERS: MEMBER CRUD
  // ===========================================================================
  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;

    const newU = {
      id: `u-${Date.now()}`,
      name: newMemberName.trim(),
      email: newMemberEmail.trim() || `${newMemberName.toLowerCase().replace(/\s+/g, '')}@piket.org`,
      role: newMemberRole,
      is_active: true
    };
    setUsers([...users, newU]);
    
    // Sync to InsForge Cloud
    addUserCloud(newU).catch(err => console.error('Cloud add user error:', err));

    setNewMemberName('');
    setNewMemberEmail('');
    showToast(`✓ Anggota "${newU.name}" berhasil ditambahkan!`);
  };

  const handleDeleteMember = (userId, userName) => {
    if (window.confirm(`Hapus anggota "${userName}"?`)) {
      setUsers(users.filter(item => item.id !== userId));
      
      // Sync to InsForge Cloud
      deleteUserCloud(userId).catch(err => console.error('Cloud delete user error:', err));
      showToast(`✓ Anggota "${userName}" berhasil dihapus.`);
    }
  };

  // ===========================================================================
  // 6. HANDLERS: GOOGLE APPS SCRIPT WEBHOOK / TELEGRAM BOT
  // ===========================================================================
  const handleSaveWebhook = (e) => {
    e.preventDefault();
    saveWebhookUrl(webhookInput);
    showToast('✓ URL Google Apps Script Webhook berhasil disimpan!');
  };

  const handleTestWebhook = async () => {
    if (!webhookInput.trim()) {
      alert('Masukkan URL Google Apps Script terlebih dahulu!');
      return;
    }
    setIsTestingWebhook(true);
    const res = await sendTestNotification(webhookInput.trim());
    setIsTestingWebhook(false);
    if (res.success) {
      showToast('🚀 ' + res.message);
    } else {
      alert('Gagal: ' + res.message);
    }
  };

  const sampleGASCode = `// =====================================================================
// GOOGLE APPS SCRIPT: FORWARD NOTIFIKASI PIKET KE TELEGRAM BOT
// =====================================================================
var BOT_TOKEN = "GANTI_DENGAN_TOKEN_BOT_TELEGRAM_ANDA";
var CHAT_ID = "GANTI_DENGAN_CHAT_ID_TELEGRAM_ANDA"; // contoh: "-100123456789" atau "12345678"

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    
    if (data.event === "test_ping") {
      var msg = "🔔 *TES KONEKSI BOT PIKET SENIN*\\n" +
                "Sistem Piket Admin Putra berhasil terhubung ke Telegram Bot!";
      sendTelegramMessage(CHAT_ID, msg);
    } 
    else if (data.event === "piket_submission") {
      var petugasList = (data.petugas || []).join(", ");
      var tasksList = (data.tasks || []).join(", ");
      
      var text = "✨ *LAPORAN PIKET SENIN SELESAI* ✨\\n\\n" +
                 "🏢 *Lantai / Area:* " + data.room_name + "\\n" +
                 "👥 *Petugas:* " + petugasList + "\\n" +
                 "⏰ *Waktu Selesai:* " + data.time_str + "\\n" +
                 "🧹 *Pekerjaan:* " + tasksList + "\\n" +
                 "📝 *Catatan:* " + (data.notes || "-") + "\\n" +
                 "📸 *Jumlah Foto:* " + (data.photo_count || 0) + " foto terlampir\\n\\n" +
                 "✅ _Status: Terverifikasi Sistem_";
                 
      // Kirim laporan dan foto TERGABUNG dalam 1 bubble pesan/album
      sendTelegramReport(CHAT_ID, text, data.photos || []);
    }
    
    return ContentService.createTextOutput(JSON.stringify({status: "ok"}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({error: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendTelegramReport(chatId, text, photos) {
  try {
    // KASUS 1: Jika tidak ada foto, kirim sebagai teks biasa
    if (!photos || photos.length === 0) {
      sendTelegramMessage(chatId, text);
      return;
    }
    
    // KASUS 2: Jika 1 Foto, kirim foto dengan teks laporan sebagai Caption-nya
    if (photos.length === 1) {
      var blob = decodeBase64ToBlob(photos[0], "bukti_piket_1.jpg");
      var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendPhoto";
      var payload = {
        chat_id: chatId,
        photo: blob,
        caption: text,
        parse_mode: "Markdown"
      };
      UrlFetchApp.fetch(url, { method: "post", payload: payload, muteHttpExceptions: true });
      return;
    }
    
    // KASUS 3: Jika 2 atau 3 Foto, gabungkan menjadi 1 Album (Media Group)
    var mediaArray = [];
    var payload = {
      chat_id: chatId
    };
    
    for (var i = 0; i < photos.length; i++) {
      var attachName = "photo_" + i;
      var blob = decodeBase64ToBlob(photos[i], "bukti_" + (i + 1) + ".jpg");
      payload[attachName] = blob;
      
      var mediaItem = {
        type: "photo",
        media: "attach://" + attachName
      };
      
      // Foto pertama membawa seluruh teks laporan sebagai caption album
      if (i === 0) {
        mediaItem.caption = text;
        mediaItem.parse_mode = "Markdown";
      }
      mediaArray.push(mediaItem);
    }
    
    payload.media = JSON.stringify(mediaArray);
    var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMediaGroup";
    
    UrlFetchApp.fetch(url, {
      method: "post",
      payload: payload,
      muteHttpExceptions: true
    });
  } catch (err) {
    Logger.log("Error sending report: " + err);
    sendTelegramMessage(chatId, text);
  }
}

function sendTelegramMessage(chatId, text) {
  var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";
  var payload = {
    chat_id: chatId,
    text: text,
    parse_mode: "Markdown"
  };
  
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  UrlFetchApp.fetch(url, options);
}

function decodeBase64ToBlob(base64DataUrl, fileName) {
  var parts = base64DataUrl.split(',');
  var base64 = parts.length > 1 ? parts[1] : parts[0];
  var mime = "image/jpeg";
  if (base64DataUrl.indexOf("data:") === 0) {
    mime = base64DataUrl.substring(5, base64DataUrl.indexOf(";"));
  }
  var decoded = Utilities.base64Decode(base64);
  return Utilities.newBlob(decoded, mime, fileName || "photo.jpg");
}`;

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(sampleGASCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
    showToast('✓ Kode Google Script disalin ke clipboard!');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Header Bar */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <Sliders size={22} color="#6366f1" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Panel Pengelola Piket (Admin Putra)
            </h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Kelola lantai, anggota, tugas SOP, rolingan, dan integrasi webhook Telegram Bot.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            title="Kunci kembali Panel Admin"
          >
            <Lock size={14} />
            Kunci / Keluar Admin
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

      {/* Nav Tabs */}
      <div style={{ display: 'flex', gap: '0.45rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
        <button
          onClick={() => setAdminTab('rooms')}
          className="btn"
          style={{
            background: adminTab === 'rooms' ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
            color: adminTab === 'rooms' ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '0.825rem',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap'
          }}
        >
          <Building2 size={15} />
          1. Tambah / Hapus Lantai ({rooms.length})
        </button>

        <button
          onClick={() => setAdminTab('members')}
          className="btn"
          style={{
            background: adminTab === 'members' ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
            color: adminTab === 'members' ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '0.825rem',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap'
          }}
        >
          <UserPlus size={15} />
          2. Tambah / Hapus Anggota ({users.length})
        </button>

        <button
          onClick={() => setAdminTab('floor-pairs')}
          className="btn"
          style={{
            background: adminTab === 'floor-pairs' ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
            color: adminTab === 'floor-pairs' ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '0.825rem',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap'
          }}
        >
          <Users size={15} />
          3. Atur Pasangan per Lantai
        </button>

        <button
          onClick={() => setAdminTab('tasks')}
          className="btn"
          style={{
            background: adminTab === 'tasks' ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
            color: adminTab === 'tasks' ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '0.825rem',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap'
          }}
        >
          <ListTodo size={15} />
          4. Tambah / Hapus Tugas SOP ({tasks.length})
        </button>

        <button
          onClick={() => setAdminTab('rolling')}
          className="btn"
          style={{
            background: adminTab === 'rolling' ? 'var(--primary)' : 'rgba(255,255,255,0.04)',
            color: adminTab === 'rolling' ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '0.825rem',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap'
          }}
        >
          <RefreshCw size={15} />
          5. Rolingan Otomatis
        </button>

        <button
          onClick={() => setAdminTab('telegram')}
          className="btn"
          style={{
            background: adminTab === 'telegram' ? '#0284c7' : 'rgba(255,255,255,0.04)',
            color: adminTab === 'telegram' ? '#ffffff' : '#38bdf8',
            fontSize: '0.825rem',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap',
            border: adminTab === 'telegram' ? '1px solid #38bdf8' : '1px solid rgba(56, 189, 248, 0.2)'
          }}
        >
          <Bot size={15} />
          6. Integrasi Telegram Bot (Google Script)
        </button>
      </div>

      {/* =================================================================== */}
      {/* 6. INTEGRASI TELEGRAM BOT (GOOGLE APPS SCRIPT WEBHOOK)               */}
      {/* =================================================================== */}
      {adminTab === 'telegram' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          
          {/* Webhook Configuration Form */}
          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <Bot size={22} color="#38bdf8" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  URL Webhook Google Apps Script
                </h3>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Setiap kali petugas piket mengirim bukti kebersihan di halaman depan, data absensi akan <strong>otomatis ditembakkan ke URL Google Script ini</strong> untuk diteruskan ke grup / bot Telegram Anda.
              </p>
            </div>

            <form onSubmit={handleSaveWebhook} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                  Web App URL Google Apps Script (Exec URL):
                </label>
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/.../exec"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '0.875rem' }}
                  required
                />
                <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.35rem' }}>
                  * Pastikan saat Deploy Web App di Google Script, akses diatur ke <em>"Anyone (Siapa saja)"</em>.
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}
                >
                  <Check size={16} />
                  Simpan URL Webhook
                </button>

                <button
                  type="button"
                  onClick={handleTestWebhook}
                  disabled={isTestingWebhook}
                  className="btn btn-secondary"
                  style={{
                    padding: '0.65rem 1.25rem',
                    fontSize: '0.85rem',
                    background: 'rgba(56, 189, 248, 0.15)',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    color: '#38bdf8'
                  }}
                >
                  <Send size={15} />
                  {isTestingWebhook ? 'Menembakkan Tes...' : 'Tes Tembak Notifikasi'}
                </button>
              </div>
            </form>

            <div style={{ padding: '1rem', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.35rem' }}>
                Status Integrasi:
              </h4>
              <p style={{ fontSize: '0.8rem', color: webhookInput ? '#34d399' : '#f87171' }}>
                {webhookInput ? '🟢 URL Webhook Aktif & Siap Menerima Data Piket' : '🔴 URL Webhook belum diisi'}
              </p>
            </div>
          </div>

          {/* Code Template and Instructions */}
          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code2 size={20} color="#818cf8" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Template Kode Google Apps Script
                </h3>
              </div>

              <button
                onClick={copyCodeToClipboard}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Copy size={13} />
                {copiedCode ? 'Tersalin!' : 'Salin Kode'}
              </button>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              1. Buka <strong>script.google.com</strong> ➔ Buat Proyek Baru.<br />
              2. Tempel kode di bawah ini, ganti <code>BOT_TOKEN</code> & <code>CHAT_ID</code> Telegram Anda.<br />
              3. Klik <strong>Deploy ➔ New Deployment ➔ Web App (Who has access: Anyone)</strong>.<br />
              4. Salin URL Web App dan tempelkan pada form di sebelah kiri.
            </p>

            <pre style={{
              background: 'rgba(0, 0, 0, 0.5)',
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.75rem',
              color: '#cbd5e1',
              fontFamily: 'monospace',
              maxHeight: '260px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap'
            }}>
              {sampleGASCode}
            </pre>
          </div>

        </div>
      )}

      {/* =================================================================== */}
      {/* 1. TAMBAH / HAPUS LANTAI PIKET                                      */}
      {/* =================================================================== */}
      {adminTab === 'rooms' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Plus size={18} color="#818cf8" />
              Form Tambah Lantai Piket Baru
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Masukkan nama lantai atau ruangan kantor yang akan dijadwalkan piket.
            </p>

            <form onSubmit={handleAddRoom} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Nama Area / Lantai
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Lantai 1 - Lobi Depan"
                  value={roomNameInput}
                  onChange={(e) => setRoomNameInput(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Nomor Lantai
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 1, 2, 3, B1, atau All"
                  value={roomFloorInput}
                  onChange={(e) => setRoomFloorInput(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '0.35rem' }}>
                <Plus size={16} />
                Simpan Lantai Baru
              </button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Daftar Lantai yang Anda Buat ({rooms.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '380px', overflowY: 'auto' }}>
              {rooms.map(room => (
                <div key={room.id} style={{
                  padding: '0.75rem 1rem',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem'
                }}>
                  {editingRoomId === room.id ? (
                    <form onSubmit={handleSaveEditRoom} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                      <input
                        type="text"
                        value={editRoomData.name}
                        onChange={(e) => setEditRoomData({ ...editRoomData, name: e.target.value })}
                        className="input-field"
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem', flex: 2 }}
                        required
                      />
                      <input
                        type="text"
                        value={editRoomData.floor}
                        onChange={(e) => setEditRoomData({ ...editRoomData, floor: e.target.value })}
                        className="input-field"
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem', width: '60px' }}
                        required
                      />
                      <button type="submit" className="btn btn-success" style={{ padding: '0.35rem 0.6rem' }}><Check size={14} /></button>
                      <button type="button" onClick={() => setEditingRoomId(null)} className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem' }}><X size={14} /></button>
                    </form>
                  ) : (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <Building2 size={18} color="#818cf8" />
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{room.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lantai: {room.floor}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          onClick={() => { setEditingRoomId(room.id); setEditRoomData({ name: room.name, floor: room.floor }); }}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room.id, room.name)}
                          style={{
                            padding: '0.35rem 0.6rem',
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            borderRadius: 'var(--radius-md)',
                            color: '#f87171',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {rooms.length === 0 && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Belum ada lantai. Silakan isi form di sebelah kiri untuk menambahkan lantai piket pertama Anda.
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* =================================================================== */}
      {/* 2. TAMBAH / HAPUS ANGGOTA                                           */}
      {/* =================================================================== */}
      {adminTab === 'members' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <UserPlus size={18} color="#818cf8" />
              Tambah Anggota Piket
            </h3>
            <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>Nama Lengkap Anggota</label>
                <input type="text" placeholder="Contoh: Budi Santoso" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} className="input-field" required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>Email / Kontak (Opsional)</label>
                <input type="email" placeholder="Contoh: budi@piket.org" value={newMemberEmail} onChange={(e) => setNewMemberEmail(e.target.value)} className="input-field" />
              </div>
              <button type="submit" className="btn btn-primary"><Plus size={16} /> Simpan Anggota</button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Daftar Anggota Anda ({users.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '380px', overflowY: 'auto' }}>
              {users.map(u => (
                <div key={u.id} style={{ padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>👤 {u.name}</span>
                  </div>
                  <button onClick={() => handleDeleteMember(u.id, u.name)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}><Trash2 size={14} /></button>
                </div>
              ))}

              {users.length === 0 && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Belum ada anggota. Silakan tambahkan nama anggota tim Anda di form sebelah kiri.
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* =================================================================== */}
      {/* 3. ATUR ANGGOTA / PASANGAN PER LANTAI (1-2 ORANG)                    */}
      {/* =================================================================== */}
      {adminTab === 'floor-pairs' && (
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Users size={20} color="#818cf8" />
              Penetapan Pasangan Anggota per Lantai Piket (1-2 Orang)
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Pilih 1 atau 2 orang anggota yang bertugas untuk setiap lantai kantor pada hari Senin (Shift: 10:00-11:30 & 22:00-23:30 WIB).
            </p>
          </div>

          {rooms.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Anda belum menambahkan lantai piket. Silakan tambahkan lantai terlebih dahulu di tab <strong>1. Tambah / Hapus Lantai</strong>.
              </p>
              <button onClick={() => setAdminTab('rooms')} className="btn btn-primary">
                <Building2 size={16} /> Buka Tab Tambah Lantai
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {rooms.map(room => {
                const schedule = schedules.find(s => s.room_id === room.id);
                const assignedUsers = users.filter(u => schedule?.user_ids?.includes(u.id));
                const isEditing = editingScheduleRoomId === room.id;

                return (
                  <div key={room.id} className="glass-panel" style={{
                    padding: '1.25rem',
                    border: isEditing ? '2px solid #6366f1' : '1px solid var(--border-subtle)',
                    background: 'rgba(0, 0, 0, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Building2 size={18} color="#818cf8" />
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>
                          {room.name}
                        </span>
                        <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                          Lantai {room.floor}
                        </span>
                      </div>

                      {!isEditing && (
                        <button
                          onClick={() => handleStartEditPair(room.id)}
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.85rem', fontSize: '0.775rem' }}
                        >
                          <Edit2 size={13} />
                          Tetapkan / Ganti Pasangan
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                          Pilih 1 atau 2 Anggota untuk {room.name} ({pairSelectedUserIds.length} terpilih):
                        </div>

                        {users.length === 0 ? (
                          <p style={{ fontSize: '0.8rem', color: '#f87171', marginBottom: '0.75rem' }}>
                            Belum ada anggota terdaftar. Tambahkan anggota di tab <strong>2. Tambah / Hapus Anggota</strong> terlebih dahulu.
                          </p>
                        ) : (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                            gap: '0.5rem',
                            marginBottom: '1rem'
                          }}>
                            {users.map(u => {
                              const isSelected = pairSelectedUserIds.includes(u.id);
                              return (
                                <div
                                  key={u.id}
                                  onClick={() => togglePairUser(u.id)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    padding: '0.45rem 0.65rem',
                                    borderRadius: 'var(--radius-sm)',
                                    background: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                                    color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                                    border: isSelected ? '1px solid #6366f1' : '1px solid var(--border-subtle)',
                                    cursor: 'pointer',
                                    fontWeight: isSelected ? 700 : 400
                                  }}
                                >
                                  <span style={{ fontSize: '0.825rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>👤 {u.name}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleSavePairAssignment(room.id)}
                            className="btn btn-success"
                            style={{ padding: '0.45rem 1rem', fontSize: '0.8rem' }}
                          >
                            <Check size={15} />
                            Simpan Pasangan
                          </button>
                          <button
                            onClick={() => setEditingScheduleRoomId(null)}
                            className="btn btn-secondary"
                            style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Petugas yang Bertugas:</span>
                        {assignedUsers.length > 0 ? (
                          assignedUsers.map(u => (
                            <div key={u.id} style={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '0.25rem 0.65rem',
                              background: 'rgba(99, 102, 241, 0.15)',
                              border: '1px solid rgba(99, 102, 241, 0.3)',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              color: '#e0e7ff'
                            }}>
                              👤 {u.name}
                            </div>
                          ))
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#f87171' }}>⚠️ Belum ada petugas yang ditetapkan. Klik tombol "Tetapkan / Ganti Pasangan".</span>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* =================================================================== */}
      {/* 4. PENGATURAN PENGERJAAN SOP                                        */}
      {/* =================================================================== */}
      {adminTab === 'tasks' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Plus size={18} color="#06b6d4" />
              Tambah Tugas / Pengerjaan SOP
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Tentukan apa saja pekerjaan yang harus dikerjakan petugas piket.
            </p>

            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Nama Pekerjaan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Menyapu & Mengepel Lantai"
                  value={taskNameInput}
                  onChange={(e) => setTaskNameInput(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                  Kategori
                </label>
                <select
                  value={taskCategoryInput}
                  onChange={(e) => setTaskCategoryInput(e.target.value)}
                  className="select-field"
                >
                  <option value="Lantai">Lantai & Selasar</option>
                  <option value="Sanitasi">Sanitasi / Toilet</option>
                  <option value="Permukaan">Kaca & Jendela</option>
                  <option value="Kerapian">Kerapian & Meja</option>
                  <option value="Sampah">Tempat Sampah</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '0.35rem' }}>
                <Plus size={16} />
                Simpan Jenis Pengerjaan
              </button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Daftar Tugas SOP ({tasks.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '380px', overflowY: 'auto' }}>
              {tasks.map(task => (
                <div key={task.id} style={{
                  padding: '0.75rem 1rem',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem'
                }}>
                  {editingTaskId === task.id ? (
                    <form onSubmit={handleSaveEditTask} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                      <input
                        type="text"
                        value={editTaskData.name}
                        onChange={(e) => setEditTaskData({ ...editTaskData, name: e.target.value })}
                        className="input-field"
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem', flex: 2 }}
                        required
                      />
                      <button type="submit" className="btn btn-success" style={{ padding: '0.35rem 0.6rem' }}><Check size={14} /></button>
                      <button type="button" onClick={() => setEditingTaskId(null)} className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem' }}><X size={14} /></button>
                    </form>
                  ) : (
                    <>
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{task.name}</div>
                        <div style={{ fontSize: '0.7rem', color: '#818cf8' }}>Kategori: {task.category || 'Umum'}</div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          onClick={() => { setEditingTaskId(task.id); setEditTaskData({ name: task.name, category: task.category }); }}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id, task.name)}
                          style={{
                            padding: '0.35rem 0.6rem',
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            borderRadius: 'var(--radius-md)',
                            color: '#f87171',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {tasks.length === 0 && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Belum ada tugas SOP. Silakan tambahkan jenis tugas piket di form sebelah kiri.
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* =================================================================== */}
      {/* 5. ROLINGAN OTOMATIS                                                */}
      {/* =================================================================== */}
      {adminTab === 'rolling' && (
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <RefreshCw size={20} color="#06b6d4" />
              Sistem Rolingan Bergilir Hari Senin
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Fitur satu klik untuk merotasi pasangan petugas ke lantai berikutnya setiap pekan.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div style={{ padding: '1.5rem', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#06b6d4', marginBottom: '0.35rem' }}>
                  🔄 Rotasi Lantai untuk Senin Depan
                </h4>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  Menggeser pasangan petugas secara bergilir: Pasangan Lantai 1 pindah ke Lantai 2, Lantai 2 pindah ke Lantai 3, dan seterusnya secara adil.
                </p>
              </div>

              <button
                onClick={handleRotateNextMonday}
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.25rem', fontSize: '0.875rem' }}
              >
                <ArrowRightLeft size={16} />
                Rotasi Pasangan ke Lantai Berikutnya
              </button>
            </div>

            <div style={{ padding: '1.5rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#818cf8', marginBottom: '0.35rem' }}>
                  ⚡ Generate Rolingan Pasangan Otomatis
                </h4>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  Membagi seluruh anggota yang Anda tambahkan secara merata menjadi pasangan 1-2 orang untuk semua lantai (Shift: 10:00-11:30 & 22:00-23:30 WIB).
                </p>
              </div>

              <button
                onClick={handleAutoGenerateRolling}
                className="btn btn-secondary"
                style={{ padding: '0.75rem 1.25rem', fontSize: '0.875rem', background: 'rgba(99, 102, 241, 0.2)', border: '1px solid #6366f1', color: '#fff' }}
              >
                <Sparkles size={16} />
                Bagi & Generate Pasangan Otomatis
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

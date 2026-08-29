import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HomeMondayPiket from './components/HomeMondayPiket';
import ScheduleWeekly from './components/ScheduleWeekly';
import ReportRecap from './components/ReportRecap';
import AdminPanel from './components/AdminPanel';
import { 
  loadFromStorage, 
  saveToStorage, 
  STORAGE_KEYS, 
  purgeExpiredAttendances, 
  TWENTY_FOUR_HOURS_MS 
} from './utils/storage';
import { 
  INITIAL_ROOMS, 
  INITIAL_TASKS, 
  INITIAL_USERS, 
  INITIAL_SCHEDULES, 
  INITIAL_ATTENDANCES 
} from './mockData';
import {
  fetchRoomsCloud,
  fetchUsersCloud,
  fetchTasksCloud,
  fetchSchedulesCloud,
  fetchAttendancesCloud,
  addAttendanceCloud,
  deleteAttendanceCloud
} from './utils/insforge';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  // Persistent States from localStorage (with master fallback)
  const [rooms, setRooms] = useState(() => loadFromStorage(STORAGE_KEYS.ROOMS, INITIAL_ROOMS));
  const [tasks, setTasks] = useState(() => loadFromStorage(STORAGE_KEYS.TASKS, INITIAL_TASKS));
  const [users, setUsers] = useState(() => loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS));
  const [schedules, setSchedules] = useState(() => loadFromStorage(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES));
  const [attendances, setAttendances] = useState(() => loadFromStorage(STORAGE_KEYS.ATTENDANCES, INITIAL_ATTENDANCES));

  // Sync from InsForge Cloud on app load
  useEffect(() => {
    async function syncFromCloud() {
      try {
        const [cloudRooms, cloudUsers, cloudTasks, cloudSchedules, cloudAttendances] = await Promise.all([
          fetchRoomsCloud(),
          fetchUsersCloud(),
          fetchTasksCloud(),
          fetchSchedulesCloud(),
          fetchAttendancesCloud()
        ]);
        if (cloudRooms && cloudRooms.length > 0) setRooms(cloudRooms);
        if (cloudUsers && cloudUsers.length > 0) setUsers(cloudUsers);
        if (cloudTasks && cloudTasks.length > 0) setTasks(cloudTasks);
        if (cloudSchedules && cloudSchedules.length > 0) setSchedules(cloudSchedules);
        if (cloudAttendances) setAttendances(cloudAttendances);
      } catch (err) {
        console.warn('InsForge initial sync fallback to local:', err);
      }
    }
    syncFromCloud();
  }, []);

  // Auto-clean expired attendances (older than 24h) periodically
  useEffect(() => {
    const cleanExpired = () => {
      setAttendances(prev => {
        const active = purgeExpiredAttendances(prev);
        if (active.length !== prev.length) {
          // Reset schedule status to pending if its attendance expired
          setSchedules(prevScheds => prevScheds.map(s => {
            const hasValidAtt = active.some(a => a.room_id === s.room_id);
            if (!hasValidAtt && s.status === 'completed') {
              return { ...s, status: 'pending' };
            }
            return s;
          }));
        }
        return active;
      });
    };

    cleanExpired();
    // Check every 5 minutes
    const interval = setInterval(cleanExpired, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync to localStorage
  useEffect(() => { saveToStorage(STORAGE_KEYS.ROOMS, rooms); }, [rooms]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.TASKS, tasks); }, [tasks]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.USERS, users); }, [users]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SCHEDULES, schedules); }, [schedules]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.ATTENDANCES, attendances); }, [attendances]);

  // Handle new attendance submission
  const handleAddAttendance = (newRecord) => {
    setAttendances(prev => [newRecord, ...prev]);

    // Mark the floor schedule as completed
    if (newRecord.room_id) {
      setSchedules(prev => prev.map(s => {
        if (s.room_id === newRecord.room_id) {
          return { ...s, status: 'completed' };
        }
        return s;
      }));
    }

    // Sync to InsForge PostgreSQL cloud
    addAttendanceCloud(newRecord).catch(err => console.error('Cloud add attendance error:', err));
  };

  // Handle delete attendance record
  const handleDeleteAttendance = (attId) => {
    const target = attendances.find(a => a.id === attId);
    const updated = attendances.filter(a => a.id !== attId);
    setAttendances(updated);

    if (target && target.room_id) {
      const remainingForRoom = updated.some(a => a.room_id === target.room_id);
      if (!remainingForRoom) {
        setSchedules(prev => prev.map(s => {
          if (s.room_id === target.room_id) {
            return { ...s, status: 'pending' };
          }
          return s;
        }));
      }
    }

    // Sync deletion to InsForge PostgreSQL cloud
    deleteAttendanceCloud(attId, target?.room_id).catch(err => console.error('Cloud delete attendance error:', err));
  };

  // Reset to empty / clean state (only when explicitly triggered by admin)
  const handleResetToEmpty = () => {
    setRooms([]);
    setTasks([]);
    setUsers([]);
    setSchedules([]);
    setAttendances([]);
  };

  return (
    <div className="app-container">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main>
        {/* Halaman Awal: Form Pengisian Piket Senin Lengkap & Live Status */}
        {activeTab === 'home' && (
          <HomeMondayPiket
            rooms={rooms}
            users={users}
            tasks={tasks}
            schedules={schedules}
            setSchedules={setSchedules}
            attendances={attendances}
            onAddAttendance={handleAddAttendance}
            onGoToAdmin={() => setActiveTab('admin')}
          />
        )}

        {/* Daftar Penugasan Piket Hari Senin */}
        {activeTab === 'schedule' && (
          <ScheduleWeekly
            schedules={schedules}
            rooms={rooms}
            users={users}
            tasks={tasks}
            attendances={attendances}
            onSelectScheduleForAttendance={() => setActiveTab('home')}
          />
        )}

        {/* Laporan & Rekapitulasi (1x24 Jam Auto-Expiry & Password Protected Deletion) */}
        {activeTab === 'reports' && (
          <ReportRecap
            attendances={attendances}
            schedules={schedules}
            rooms={rooms}
            users={users}
            tasks={tasks}
            onDeleteAttendance={handleDeleteAttendance}
          />
        )}

        {/* Panel Pengelola Admin */}
        {activeTab === 'admin' && (
          <AdminPanel
            rooms={rooms}
            setRooms={setRooms}
            tasks={tasks}
            setTasks={setTasks}
            users={users}
            setUsers={setUsers}
            schedules={schedules}
            setSchedules={setSchedules}
            attendances={attendances}
            setAttendances={setAttendances}
            onResetToEmpty={handleResetToEmpty}
            onLoadTemplateData={() => {}}
          />
        )}
      </main>
    </div>
  );
}

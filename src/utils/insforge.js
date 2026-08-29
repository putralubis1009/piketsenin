import { createClient } from '@insforge/sdk';
import { 
  INITIAL_ROOMS, 
  INITIAL_USERS, 
  INITIAL_TASKS, 
  INITIAL_SCHEDULES 
} from '../mockData';
import { purgeExpiredAttendances } from './storage';

export const INSFORGE_BASE_URL = 'https://dyaqin4s.ap-southeast.insforge.app';
export const INSFORGE_ANON_KEY = 'ik_d89556dc750ea8069aaa2f9662f6644d';

export const insforge = createClient({
  baseUrl: INSFORGE_BASE_URL,
  anonKey: INSFORGE_ANON_KEY
});

// =============================================================================
// ROOMS (LANTAI) CLOUD SYNC
// =============================================================================
export async function fetchRoomsCloud() {
  try {
    const { data, error } = await insforge.database
      .from('rooms')
      .select()
      .order('floor', { ascending: true });
    
    if (error || !data || data.length === 0) {
      return INITIAL_ROOMS;
    }
    return data;
  } catch (e) {
    console.warn('InsForge fetchRooms error, using fallback:', e);
    return INITIAL_ROOMS;
  }
}

export async function addRoomCloud(room) {
  try {
    await insforge.database.from('rooms').insert([{
      id: room.id,
      name: room.name,
      floor: room.floor,
      description: room.description || '',
      is_active: room.is_active !== false
    }]);
  } catch (e) {
    console.error('InsForge addRoom error:', e);
  }
}

export async function updateRoomCloud(room) {
  try {
    await insforge.database.from('rooms')
      .update({ name: room.name, floor: room.floor })
      .eq('id', room.id);
  } catch (e) {
    console.error('InsForge updateRoom error:', e);
  }
}

export async function deleteRoomCloud(roomId) {
  try {
    await insforge.database.from('rooms').delete().eq('id', roomId);
    await insforge.database.from('schedules').delete().eq('room_id', roomId);
  } catch (e) {
    console.error('InsForge deleteRoom error:', e);
  }
}

// =============================================================================
// USERS (ANGGOTA) CLOUD SYNC
// =============================================================================
export async function fetchUsersCloud() {
  try {
    const { data, error } = await insforge.database
      .from('users')
      .select()
      .order('created_at', { ascending: true });
    
    if (error || !data || data.length === 0) {
      return INITIAL_USERS;
    }
    return data;
  } catch (e) {
    console.warn('InsForge fetchUsers error, using fallback:', e);
    return INITIAL_USERS;
  }
}

export async function addUserCloud(user) {
  try {
    await insforge.database.from('users').insert([{
      id: user.id,
      name: user.name,
      email: user.email || '',
      role: user.role || 'anggota',
      is_active: user.is_active !== false
    }]);
  } catch (e) {
    console.error('InsForge addUser error:', e);
  }
}

export async function deleteUserCloud(userId) {
  try {
    await insforge.database.from('users').delete().eq('id', userId);
  } catch (e) {
    console.error('InsForge deleteUser error:', e);
  }
}

// =============================================================================
// TASKS (TUGAS SOP) CLOUD SYNC
// =============================================================================
export async function fetchTasksCloud() {
  try {
    const { data, error } = await insforge.database
      .from('tasks')
      .select()
      .order('created_at', { ascending: true });
    
    if (error || !data || data.length === 0) {
      return INITIAL_TASKS;
    }
    return data;
  } catch (e) {
    console.warn('InsForge fetchTasks error, using fallback:', e);
    return INITIAL_TASKS;
  }
}

export async function addTaskCloud(task) {
  try {
    await insforge.database.from('tasks').insert([{
      id: task.id,
      name: task.name,
      category: task.category || 'Lantai',
      points: task.points || 10,
      is_active: task.is_active !== false
    }]);
  } catch (e) {
    console.error('InsForge addTask error:', e);
  }
}

export async function updateTaskCloud(task) {
  try {
    await insforge.database.from('tasks')
      .update({ name: task.name, category: task.category })
      .eq('id', task.id);
  } catch (e) {
    console.error('InsForge updateTask error:', e);
  }
}

export async function deleteTaskCloud(taskId) {
  try {
    await insforge.database.from('tasks').delete().eq('id', taskId);
  } catch (e) {
    console.error('InsForge deleteTask error:', e);
  }
}

// =============================================================================
// SCHEDULES (JADWAL PENUGASAN PASANGAN) CLOUD SYNC
// =============================================================================
export async function fetchSchedulesCloud() {
  try {
    const { data, error } = await insforge.database
      .from('schedules')
      .select();
    
    if (error || !data || data.length === 0) {
      return INITIAL_SCHEDULES;
    }
    return data;
  } catch (e) {
    console.warn('InsForge fetchSchedules error, using fallback:', e);
    return INITIAL_SCHEDULES;
  }
}

export async function saveSchedulesCloud(schedules) {
  try {
    for (const s of schedules) {
      await insforge.database.from('schedules').upsert([{
        id: s.id,
        day: s.day || 'senin',
        room_id: s.room_id,
        user_ids: s.user_ids,
        task_ids: s.task_ids,
        shift: s.shift || '10:00 - 11:30 & 22:00 - 23:30 WIB',
        status: s.status || 'pending',
        updated_at: new Date().toISOString()
      }]);
    }
  } catch (e) {
    console.error('InsForge saveSchedules error:', e);
  }
}

// =============================================================================
// ATTENDANCES (LAPORAN & REKAP) CLOUD SYNC
// =============================================================================
export async function fetchAttendancesCloud() {
  try {
    const { data, error } = await insforge.database
      .from('attendances')
      .select()
      .order('timestamp', { ascending: false });
    
    if (error || !data) {
      return [];
    }
    return purgeExpiredAttendances(data);
  } catch (e) {
    console.warn('InsForge fetchAttendances error, using fallback:', e);
    return [];
  }
}

export async function addAttendanceCloud(attendance) {
  try {
    await insforge.database.from('attendances').insert([{
      id: attendance.id,
      schedule_id: attendance.schedule_id || null,
      room_id: attendance.room_id,
      user_ids: attendance.user_ids,
      task_ids: attendance.task_ids,
      shift: attendance.shift,
      timestamp: attendance.timestamp || new Date().toISOString(),
      photo_url: attendance.photo_url || '',
      photo_urls: attendance.photo_urls || [],
      notes: attendance.notes || '',
      status: attendance.status || 'verified'
    }]);

    // Update status schedule in cloud
    if (attendance.room_id) {
      await insforge.database.from('schedules')
        .update({ status: 'completed', updated_at: new Date().toISOString() })
        .eq('room_id', attendance.room_id);
    }
  } catch (e) {
    console.error('InsForge addAttendance error:', e);
  }
}

export async function deleteAttendanceCloud(attendanceId, roomId) {
  try {
    await insforge.database.from('attendances').delete().eq('id', attendanceId);

    // If no more attendance for this room today, reset room status back to pending
    if (roomId) {
      const { data } = await insforge.database
        .from('attendances')
        .select()
        .eq('room_id', roomId);
      
      const activeForRoom = purgeExpiredAttendances(data || []);
      if (activeForRoom.length === 0) {
        await insforge.database.from('schedules')
          .update({ status: 'pending', updated_at: new Date().toISOString() })
          .eq('room_id', roomId);
      }
    }
  } catch (e) {
    console.error('InsForge deleteAttendance error:', e);
  }
}

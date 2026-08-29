/**
 * Algoritma Rolingan Piket Khusus Hari SENIN
 * Shift 1: 10:00 - 11:30 WIB
 * Shift 2: 22:00 - 23:30 WIB
 */
export function generateMondayRollingSchedules(users, rooms, tasks, options = {}) {
  const activeUsers = users.filter(u => u.is_active !== false);
  const activeRooms = rooms.filter(r => r.is_active !== false);
  const activeTasks = tasks.filter(t => t.is_active !== false);

  if (activeRooms.length === 0 || activeUsers.length === 0) return [];

  const {
    membersPerRoom = 2,
    shiftTime = '10:00 - 11:30 WIB & 22:00 - 23:30 WIB'
  } = options;

  const newSchedules = [];
  let userIdx = 0;

  activeRooms.forEach((room) => {
    const assignedUserIds = [];
    for (let i = 0; i < membersPerRoom; i++) {
      if (activeUsers.length > 0) {
        const user = activeUsers[userIdx % activeUsers.length];
        if (user && !assignedUserIds.includes(user.id)) {
          assignedUserIds.push(user.id);
        }
        userIdx++;
      }
    }

    newSchedules.push({
      id: `s-senin-${room.id}`,
      day: 'senin',
      room_id: room.id,
      user_ids: assignedUserIds,
      task_ids: activeTasks.map(t => t.id),
      shift: shiftTime,
      status: 'pending'
    });
  });

  return newSchedules;
}

export function rotateMondaySchedules(currentSchedules, rooms) {
  if (!currentSchedules || currentSchedules.length <= 1) return currentSchedules;

  const userAssignments = currentSchedules.map(s => s.user_ids);
  
  const rotatedAssignments = [
    userAssignments[userAssignments.length - 1],
    ...userAssignments.slice(0, userAssignments.length - 1)
  ];

  return currentSchedules.map((sched, idx) => ({
    ...sched,
    id: `s-senin-${sched.room_id}-${Date.now()}`,
    user_ids: rotatedAssignments[idx] || sched.user_ids,
    status: 'pending'
  }));
}

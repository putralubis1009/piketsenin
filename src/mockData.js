// Master Initial Data for Piket Hari Senin

export const INITIAL_ROOMS = [
  {
    id: 'r-lantai-dasar-teras',
    name: 'Lantai Dasar + Teras ( Kecuali Ruang Nonton)',
    floor: '1',
    description: 'Area Lantai Dasar dan Teras Depan',
    is_active: true
  },
  {
    id: 'r-ruang-nonton-sampah',
    name: 'Ruang Nonton + Buang Sampah',
    floor: '1',
    description: 'Area Ruang Nonton dan Pembuangan Sampah',
    is_active: true
  },
  {
    id: 'r-lantai-2-15',
    name: 'Lantai 2 + Lantai 1,5',
    floor: '2',
    description: 'Area Lantai 2 dan Mezzanine 1,5',
    is_active: true
  },
  {
    id: 'r-lantai-3',
    name: 'Lantai 3',
    floor: '3',
    description: 'Area Lantai 3',
    is_active: true
  }
];

export const INITIAL_USERS = [
  { id: 'u-roy', name: 'ROY', email: 'roy@piket.org', role: 'anggota', is_active: true },
  { id: 'u-fadila', name: 'FADILA', email: 'fadila@piket.org', role: 'anggota', is_active: true },
  { id: 'u-irfan', name: 'IRFAN', email: 'irfan@piket.org', role: 'anggota', is_active: true },
  { id: 'u-rizal', name: 'RIZAL', email: 'rizal@piket.org', role: 'anggota', is_active: true },
  { id: 'u-putra', name: 'PUTRA', email: 'putra@piket.org', role: 'admin', is_active: true },
  { id: 'u-noel', name: 'NOEL', email: 'noel@piket.org', role: 'anggota', is_active: true },
  { id: 'u-rina', name: 'RINA', email: 'rina@piket.org', role: 'anggota', is_active: true },
  { id: 'u-gatot', name: 'GATOT', email: 'gatot@piket.org', role: 'anggota', is_active: true }
];

export const INITIAL_TASKS = [
  { id: 't-sapu', name: 'SAPU', category: 'Lantai', points: 10, is_active: true },
  { id: 't-pel', name: 'PEL', category: 'Lantai', points: 10, is_active: true },
  { id: 't-sampah', name: 'BUANG SAMPAH', category: 'Sampah', points: 10, is_active: true }
];

export const INITIAL_SCHEDULES = [
  {
    id: 's-senin-dasar',
    day: 'senin',
    room_id: 'r-lantai-dasar-teras',
    user_ids: ['u-roy', 'u-fadila'],
    task_ids: ['t-sapu', 't-pel', 't-sampah'],
    shift: '10:00 - 11:30 & 22:00 - 23:30 WIB',
    status: 'pending'
  },
  {
    id: 's-senin-nonton',
    day: 'senin',
    room_id: 'r-ruang-nonton-sampah',
    user_ids: ['u-irfan', 'u-rizal'],
    task_ids: ['t-sapu', 't-pel', 't-sampah'],
    shift: '10:00 - 11:30 & 22:00 - 23:30 WIB',
    status: 'pending'
  },
  {
    id: 's-senin-l2',
    day: 'senin',
    room_id: 'r-lantai-2-15',
    user_ids: ['u-rina', 'u-gatot'],
    task_ids: ['t-sapu', 't-pel', 't-sampah'],
    shift: '10:00 - 11:30 & 22:00 - 23:30 WIB',
    status: 'pending'
  },
  {
    id: 's-senin-l3',
    day: 'senin',
    room_id: 'r-lantai-3',
    user_ids: ['u-putra', 'u-noel'],
    task_ids: ['t-sapu', 't-pel', 't-sampah'],
    shift: '10:00 - 11:30 & 22:00 - 23:30 WIB',
    status: 'pending'
  }
];

export const INITIAL_ATTENDANCES = [];

export const DAYS_OF_WEEK = [
  { id: 'senin', name: 'Senin', short: 'Sen', dayIndex: 1 },
  { id: 'selasa', name: 'Selasa', short: 'Sel', dayIndex: 2 },
  { id: 'rabu', name: 'Rabu', short: 'Rab', dayIndex: 3 },
  { id: 'kamis', name: 'Kamis', short: 'Kam', dayIndex: 4 },
  { id: 'jumat', name: 'Jumat', short: 'Jum', dayIndex: 5 },
  { id: 'sabtu', name: 'Sabtu', short: 'Sab', dayIndex: 6 },
  { id: 'minggu', name: 'Minggu', short: 'Min', dayIndex: 0 },
];

import { getWebhookUrl } from './storage';

/**
 * Kirim data absensi piket ke Google Apps Script Webhook untuk diteruskan ke Telegram Bot
 */
export async function sendPiketNotificationToWebhook(data) {
  const webhookUrl = getWebhookUrl();
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return { success: false, reason: 'URL Webhook belum diatur di Panel Admin.' };
  }

  try {
    const payload = {
      event: 'piket_submission',
      timestamp: data.timestamp || new Date().toISOString(),
      time_str: data.shift || new Date().toLocaleTimeString('id-ID'),
      room_name: data.room_name || 'Area Piket',
      petugas: data.petugas_names || [],
      tasks: data.task_names || [],
      notes: data.notes || '-',
      photo_count: (data.photo_urls && data.photo_urls.length) || 0,
      photos: data.photo_urls || []
    };

    // Google Apps Script requires text/plain or no-cors to bypass CORS restrictions
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    return { success: true };
  } catch (error) {
    console.error('Gagal mengirim ke Webhook:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Kirim pesan tes notifikasi dari Panel Admin
 */
export async function sendTestNotification(customUrl) {
  const url = customUrl || getWebhookUrl();
  if (!url || !url.startsWith('http')) {
    return { success: false, message: 'URL Webhook tidak valid.' };
  }

  try {
    const payload = {
      event: 'test_ping',
      timestamp: new Date().toISOString(),
      message: '🔔 Tes Notifikasi dari Sistem Piket Hari Senin (Admin Putra) berhasil terhubung!',
      admin: 'ADMIN PUTRA'
    };

    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    return { success: true, message: 'Tes notifikasi berhasil ditembakkan ke URL Google Apps Script!' };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

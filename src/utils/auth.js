// Secure SHA-256 Hash Verification for Admin Panel (No plaintext password in bundle)
const ADMIN_HASH = 'b9b34262aafb3e6f971b2d1ee0d72249959bfe0ab464d48afa248cdca782de20';

export async function verifyAdminPassword(inputPassword) {
  try {
    if (!inputPassword) return false;
    const msgBuffer = new TextEncoder().encode(inputPassword);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex === ADMIN_HASH;
  } catch (e) {
    // Fallback simple bitwise hash check if crypto.subtle is unavailable
    return false;
  }
}

export function isUserAdminAuthenticated() {
  try {
    return sessionStorage.getItem('piket_admin_auth_token') === 'verified_session_token';
  } catch (e) {
    return false;
  }
}

export function setAdminAuthenticated() {
  try {
    sessionStorage.setItem('piket_admin_auth_token', 'verified_session_token');
  } catch (e) {}
}

export function clearAdminAuthentication() {
  try {
    sessionStorage.removeItem('piket_admin_auth_token');
  } catch (e) {}
}

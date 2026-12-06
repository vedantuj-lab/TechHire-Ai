import { UserAccount, UserRole } from '../types/assessment';

const USERS_KEY = 'techhire_users_db_v1';
const SESSION_PERSISTENT_KEY = 'techhire_session_user_id_v1';
const SESSION_TEMP_KEY = 'techhire_session_temp_user_id_v1';

export const ALLOWED_ROLES: UserRole[] = ['Student', 'Developer', 'Professional', 'Recruiter'];

export function generateSaltHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic mixing only if subtle crypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function loadAllUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllUsers(users: UserAccount[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveSessionUser(): UserAccount | null {
  try {
    const userId =
      sessionStorage.getItem(SESSION_TEMP_KEY) || localStorage.getItem(SESSION_PERSISTENT_KEY);
    if (!userId) return null;
    const users = loadAllUsers();
    return users.find((u) => u.id === userId) || null;
  } catch {
    return null;
  }
}

export function persistSession(userId: string, rememberMe: boolean): void {
  try {
    if (rememberMe) {
      localStorage.setItem(SESSION_PERSISTENT_KEY, userId);
      sessionStorage.removeItem(SESSION_TEMP_KEY);
    } else {
      sessionStorage.setItem(SESSION_TEMP_KEY, userId);
      localStorage.removeItem(SESSION_PERSISTENT_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_PERSISTENT_KEY);
    sessionStorage.removeItem(SESSION_TEMP_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9_-]{3,24}$/.test(username.trim());
}

export async function processAvatarUpload(file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, WebP, or GIF image.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('Profile photo must be 2MB or smaller.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  photoDataUrl?: string;
  organization: string;
  role: UserRole;
  rememberMe: boolean;
}): Promise<UserAccount> {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const username = input.username.trim().toLowerCase();
  const organization = input.organization.trim();

  if (fullName.length < 2) throw new Error('Full name must be at least 2 characters.');
  if (!validateEmail(email)) throw new Error('Please enter a valid email address.');
  if (!validateUsername(username)) {
    throw new Error('Username must be 3–24 characters using letters, numbers, _ or -.');
  }
  if (input.password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  if (input.password !== input.confirmPassword) {
    throw new Error('Passwords do not match.');
  }
  if (!ALLOWED_ROLES.includes(input.role)) {
    throw new Error('Please select a valid role.');
  }

  const users = loadAllUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists.');
  }
  if (users.some((u) => u.username.toLowerCase() === username)) {
    throw new Error('This username is already taken.');
  }

  const salt = generateSaltHex();
  const passwordHash = await hashPassword(input.password, salt);

  const newUser: UserAccount = {
    id: `usr_${Date.now().toString(36)}_${generateSaltHex(4)}`,
    fullName,
    email,
    username,
    passwordHash,
    salt,
    photoDataUrl: input.photoDataUrl,
    organization: organization || 'Independent Engineer',
    role: input.role,
    createdAt: new Date().toISOString(),
  };

  saveAllUsers([...users, newUser]);
  persistSession(newUser.id, input.rememberMe);
  return newUser;
}

export async function loginUser(input: {
  identifier: string;
  password: string;
  rememberMe: boolean;
}): Promise<UserAccount> {
  const idClean = input.identifier.trim().toLowerCase();
  if (!idClean || !input.password) {
    throw new Error('Enter your email/username and password.');
  }

  const users = loadAllUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === idClean || u.username.toLowerCase() === idClean
  );

  if (!user) {
    throw new Error('Invalid credentials. Check your email/username and password.');
  }

  const candidateHash = await hashPassword(input.password, user.salt);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Invalid credentials. Check your email/username and password.');
  }

  persistSession(user.id, input.rememberMe);
  return user;
}

export async function resetUserPassword(input: {
  identifier: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<void> {
  const idClean = input.identifier.trim().toLowerCase();
  if (!idClean) throw new Error('Enter the email or username associated with your account.');
  if (input.newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters.');
  }
  if (input.newPassword !== input.confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  const users = loadAllUsers();
  const idx = users.findIndex(
    (u) => u.email.toLowerCase() === idClean || u.username.toLowerCase() === idClean
  );
  if (idx === -1) {
    throw new Error('No matching account found for that email or username.');
  }

  const newSalt = generateSaltHex();
  const newHash = await hashPassword(input.newPassword, newSalt);
  users[idx] = { ...users[idx], salt: newSalt, passwordHash: newHash };
  saveAllUsers(users);
}

export function updateUserAccount(
  userId: string,
  updates: Partial<Pick<UserAccount, 'fullName' | 'organization' | 'role' | 'photoDataUrl'>>
): UserAccount | null {
  const users = loadAllUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...updates };
  saveAllUsers(users);
  return users[idx];
}

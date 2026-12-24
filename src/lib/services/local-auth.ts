import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

export const LOCAL_USER_COOKIE = 'zakia_local_session';
const LOCAL_USERS_FILE = path.join(process.cwd(), 'src/lib/data/local-users.json');
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface LocalUserRecord {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  password_salt: string;
  role: 'customer' | 'admin';
  address?: string | null;
  phone?: string | null;
  created_at: string;
  updated_at: string;
}

function getSessionSecret(): string {
  return (
    process.env.LOCAL_AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'zakia-beauty-salon-local-auth-secret-v1'
  );
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const stored = Buffer.from(storedHash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

export function createLocalSessionToken(userId: string): string {
  const payload = JSON.stringify({
    uid: userId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyLocalSessionToken(token?: string | null): string | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  try {
    const expected = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

async function readLocalUsers(): Promise<LocalUserRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalUsers(users: LocalUserRecord[]): Promise<{ ok: boolean; readOnly?: boolean }> {
  try {
    await fs.mkdir(path.dirname(LOCAL_USERS_FILE), { recursive: true });
    await fs.writeFile(LOCAL_USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
    return { ok: true };
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    return { ok: false, readOnly: code === 'EROFS' || code === 'EACCES' || code === 'EPERM' };
  }
}

export async function getLocalUserById(id: string): Promise<LocalUserRecord | null> {
  const users = await readLocalUsers();
  return users.find((u) => u.id === id) || null;
}

export async function getLocalUserByEmail(email: string): Promise<LocalUserRecord | null> {
  const norm = email.trim().toLowerCase();
  const users = await readLocalUsers();
  return users.find((u) => u.email.toLowerCase() === norm) || null;
}

export async function createLocalUser(input: {
  email: string;
  password: string;
  fullName: string;
}): Promise<{ user?: LocalUserRecord; error?: string }> {
  const normEmail = input.email.trim().toLowerCase();
  const users = await readLocalUsers();

  if (users.some((u) => u.email.toLowerCase() === normEmail)) {
    return { error: 'An account with this email already exists. Please sign in instead.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const now = new Date().toISOString();
  const record: LocalUserRecord = {
    id: crypto.randomUUID(),
    email: normEmail,
    full_name: input.fullName.trim() || normEmail.split('@')[0] || 'Zakia Member',
    password_hash: hashPassword(input.password, salt),
    password_salt: salt,
    role: 'customer',
    address: null,
    phone: null,
    created_at: now,
    updated_at: now,
  };

  users.push(record);
  const writeRes = await writeLocalUsers(users);
  if (!writeRes.ok) {
    return {
      error: writeRes.readOnly
        ? 'READONLY_FS'
        : 'Unable to save account locally right now.',
    };
  }
  return { user: record };
}

export async function authenticateLocalUser(
  email: string,
  password: string
): Promise<{ user?: LocalUserRecord; error?: string }> {
  const user = await getLocalUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
    return { error: 'Invalid email or password.' };
  }
  return { user };
}

export async function updateLocalUser(
  userId: string,
  updates: {
    email?: string;
    password?: string;
    fullName?: string;
    address?: string;
    phone?: string;
  }
): Promise<{ user?: LocalUserRecord; error?: string }> {
  const users = await readLocalUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { error: 'Account not found.' };
  }

  const current = users[idx];

  if (updates.email) {
    const nextEmail = updates.email.trim().toLowerCase();
    if (
      nextEmail !== current.email.toLowerCase() &&
      users.some((u) => u.id !== userId && u.email.toLowerCase() === nextEmail)
    ) {
      return { error: 'That email address is already in use by another account.' };
    }
    current.email = nextEmail;
  }

  if (updates.fullName !== undefined) {
    current.full_name = updates.fullName.trim() || current.full_name;
  }
  if (updates.address !== undefined) {
    current.address = updates.address.trim();
  }
  if (updates.phone !== undefined) {
    current.phone = updates.phone.trim();
  }
  if (updates.password) {
    const salt = crypto.randomBytes(16).toString('hex');
    current.password_salt = salt;
    current.password_hash = hashPassword(updates.password, salt);
  }

  current.updated_at = new Date().toISOString();
  users[idx] = current;
  const writeRes = await writeLocalUsers(users);
  if (!writeRes.ok) {
    return {
      error: writeRes.readOnly
        ? 'READONLY_FS'
        : 'Unable to update account locally right now.',
    };
  }
  return { user: current };
}

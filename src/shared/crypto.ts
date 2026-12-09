import type { BackupData } from '../db/types';

const ITERATIONS = 250_000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;

export interface EncryptedBackup {
  version: 1;
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: number[];
  iv: number[];
  data: number[];
}

// Creates an ArrayBuffer-backed byte array compatible with Web Crypto.
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const passwordBytes = new TextEncoder().encode(password);

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(passwordBytes),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptBackup(
  data: BackupData,
  password: string,
): Promise<EncryptedBackup> {
  if (!password) {
    throw new Error('La contraseña no puede estar vacía.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

  const key = await deriveKey(password, salt);

  const plaintext = new TextEncoder().encode(JSON.stringify(data));

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
    },
    key,
    toArrayBuffer(plaintext),
  );

  return {
    version: 1,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: ITERATIONS,
    salt: Array.from(salt),
    iv: Array.from(iv),
    data: Array.from(new Uint8Array(encrypted)),
  };
}

export async function decryptBackup(
  payload: EncryptedBackup,
  password: string,
): Promise<BackupData> {
  if (!password) {
    throw new Error('La contraseña no puede estar vacía.');
  }

  if (
    payload.version !== 1 ||
    payload.algorithm !== 'AES-GCM' ||
    payload.kdf !== 'PBKDF2-SHA256' ||
    payload.iterations !== ITERATIONS
  ) {
    throw new Error('Formato de backup cifrado no compatible.');
  }

  const salt = new Uint8Array(payload.salt);
  const iv = new Uint8Array(payload.iv);
  const encryptedData = new Uint8Array(payload.data);

  const key = await deriveKey(password, salt);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
    },
    key,
    toArrayBuffer(encryptedData),
  );

  const json = new TextDecoder().decode(decrypted);

  return JSON.parse(json) as BackupData;
}

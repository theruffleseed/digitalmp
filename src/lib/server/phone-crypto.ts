function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function encryptionKey(): Promise<CryptoKey | null> {
  const configured = process.env.NOTIFICATION_ENCRYPTION_KEY;
  let raw: Uint8Array | null = null;

  if (configured) {
    const fromBase64 = fromBase64Url(configured);
    if (fromBase64.length === 32) raw = fromBase64;
    else if (configured.length === 32) raw = new TextEncoder().encode(configured);
    else return null;
  } else if (
    process.env.NODE_ENV !== "production" ||
    process.env.DEMO_OTP_ENABLED === "true"
  ) {
    raw = new Uint8Array(
      await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode("digitalmp-dev-notification"),
      ),
    );
  }

  if (!raw) return null;
  return crypto.subtle.importKey(
    "raw",
    raw as BufferSource,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptPhone(phone: string): Promise<string | null> {
  const key = await encryptionKey();
  if (!key) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(phone),
    ),
  );
  return `v2.${toBase64Url(iv)}.${toBase64Url(encrypted)}`;
}

export async function decryptPhone(
  value: string | null | undefined,
): Promise<string | null> {
  if (!value) return null;
  const key = await encryptionKey();
  if (!key) return null;
  const [version, iv, data] = value.split(".");
  if (version !== "v2" || !iv || !data) return null;
  try {
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64Url(iv) },
      key,
      fromBase64Url(data),
    );
    return new TextDecoder().decode(decrypted);
  } catch {
    return null;
  }
}

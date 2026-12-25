import { isLiveSite } from "@/lib/publication";

/** Cloudflare's published test keys. They always pass and work on any address. */
const testKeys = {
  site: "1x00000000000000000000AA",
  secret: "1x0000000000000000000000000000000AA",
};

const verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** The key to use. The live site has none when the setting is a test key. */
function usableKey(setting = "", testKey: string) {
  if (!isLiveSite()) return setting || testKey;
  return /^[1-3]x0/.test(setting) ? "" : setting;
}

export const turnstileSiteKey = () =>
  usableKey(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY, testKeys.site);

const turnstileSecret = () =>
  usableKey(process.env.TURNSTILE_SECRET_KEY, testKeys.secret);

/** Whether Cloudflare accepts the form's token. Each token works once. */
export async function passesTurnstile(token: unknown) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const secret = turnstileSecret();
  if (!secret) throw new Error("The real Turnstile secret key is missing.");
  const response = await fetch(verifyUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret, response: token }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Turnstile could not be reached.");
  const { success } = (await response.json()) as { success?: boolean };
  return success === true;
}

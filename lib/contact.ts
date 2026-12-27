import { siteConfig } from "@/config/site";

// Contact form delivery via Web3Forms (https://docs.web3forms.com): the
// browser posts straight to their API and they email the message to the
// address the access key was created for. No server of our own involved —
// Web3Forms' free plan requires browser-side submission anyway.

export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export const CONTACT_LIMITS = { name: 200, email: 320, message: 5000 } as const;

export type ContactMessage = {
  name: string;
  email: string;
  message: string;
  // Hidden honeypot checkbox: real visitors never tick it; form-filling bots do.
  botcheck: boolean;
};

export type SendResult = { ok: true } | { ok: false; error: string };

const GENERIC_ERROR = `Something went wrong. You can also email ${siteConfig.email} directly.`;

export function buildSubmission(message: ContactMessage, accessKey: string) {
  return {
    access_key: accessKey,
    subject: `New message from ${message.name} via ${siteConfig.name}'s website`,
    from_name: `${siteConfig.name} website`,
    name: message.name,
    // Web3Forms uses `email` as the reply-to, so replying goes to the sender.
    email: message.email,
    message: message.message,
    botcheck: message.botcheck,
  };
}

export async function sendContactMessage(
  message: ContactMessage,
  {
    accessKey = siteConfig.contactFormAccessKey,
    fetchImpl = fetch,
  }: { accessKey?: string; fetchImpl?: typeof fetch } = {},
): Promise<SendResult> {
  // A bot ticked the honeypot: report success without sending anything, so it
  // learns nothing.
  if (message.botcheck) return { ok: true };

  if (!accessKey) {
    return { ok: false, error: `The contact form isn't set up yet — please email ${siteConfig.email}.` };
  }

  try {
    const response = await fetchImpl(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(buildSubmission(message, accessKey)),
    });

    if (response.status === 429) {
      return { ok: false, error: "Too many messages sent. Please try again in an hour." };
    }

    const body = (await response.json().catch(() => null)) as { success?: boolean } | null;
    return response.ok && body?.success ? { ok: true } : { ok: false, error: GENERIC_ERROR };
  } catch {
    return { ok: false, error: GENERIC_ERROR };
  }
}

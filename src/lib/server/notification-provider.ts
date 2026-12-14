import type { NotificationChannel } from "@/generated/prisma-node/enums";

type SendInput = {
  channel: NotificationChannel;
  phone: string;
  body: string;
};

type SendResult =
  | { ok: true; provider: string; channel: NotificationChannel; id?: string }
  | { ok: false; provider: string; error: string };

function twilioConfig() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const smsFrom = process.env.TWILIO_SMS_FROM;
  const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;
  return sid && token && (smsFrom || whatsappFrom)
    ? { sid, token, smsFrom, whatsappFrom }
    : null;
}

export function notificationProviderName() {
  return twilioConfig() ? "twilio" : "dev";
}

function maskPhone(phone: string) {
  if (phone.length <= 4) return "****";
  return `${phone.slice(0, 3)}****${phone.slice(-2)}`;
}

export async function sendNotificationMessage(
  input: SendInput,
): Promise<SendResult> {
  const config = twilioConfig();
  if (!config) {
    console.info(
      `[dev-notification] ${input.channel} to ${maskPhone(input.phone)}: ${input.body}`,
    );
    return {
      ok: true,
      provider: "dev",
      channel: input.channel,
    };
  }

  let channel = input.channel;
  let from = channel === "WHATSAPP" ? config.whatsappFrom : config.smsFrom;
  if (channel === "WHATSAPP" && !from) {
    channel = "SMS";
    from = config.smsFrom;
  }
  if (!from) {
    return {
      ok: false,
      provider: "twilio",
      error: "NO_SENDER_CONFIGURED",
    };
  }

  const to =
    channel === "WHATSAPP"
      ? `whatsapp:${input.phone.startsWith("+") ? input.phone : `+${input.phone}`}`
      : input.phone.startsWith("+")
        ? input.phone
        : `+${input.phone}`;
  const fromValue =
    channel === "WHATSAPP"
      ? `whatsapp:${from.startsWith("+") ? from : `+${from}`}`
      : from;

  const body = new URLSearchParams({ To: to, From: fromValue, Body: input.body });
  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${config.sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${config.sid}:${config.token}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
        signal: AbortSignal.timeout(10000),
      },
    );
    const payload = (await response.json()) as { sid?: string; message?: string };
    if (!response.ok) {
      return {
        ok: false,
        provider: "twilio",
        error: payload.message ?? `HTTP_${response.status}`,
      };
    }
    return {
      ok: true,
      provider: "twilio",
      channel,
      id: payload.sid,
    };
  } catch (error) {
    return {
      ok: false,
      provider: "twilio",
      error: error instanceof Error ? error.message : "NETWORK_ERROR",
    };
  }
}

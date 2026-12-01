import { BUSINESS_CONFIG } from "@/lib/config";

export interface WhatsAppEnquiryPayload {
  refCode: string;
  name: string;
  phone: string;
  itemType: string;
  itemName: string;
  dimensions?: string;
  quantity?: string;
  materialFinish?: string;
  urgency?: string;
  message?: string;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppDeepLink(text: string, targetNumber?: string): string {
  const cleanNumber = (targetNumber || BUSINESS_CONFIG.whatsappNumber).replace(/\D/g, "");
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

export function formatEnquiryWhatsAppMessage(payload: WhatsAppEnquiryPayload): string {
  const lines = [
    `Hello ${BUSINESS_CONFIG.name},`,
    `I submitted a printing enquiry on your website.`,
    ``,
    `Ref ID: ${payload.refCode}`,
    `Service / Product: ${payload.itemName}`,
    payload.dimensions ? `Size / Dimensions: ${payload.dimensions}` : null,
    payload.quantity ? `Quantity: ${payload.quantity}` : null,
    payload.materialFinish ? `Material / Finish: ${payload.materialFinish}` : null,
    payload.urgency ? `Turnaround: ${payload.urgency}` : null,
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    payload.message ? `Notes: ${payload.message}` : null,
    ``,
    `Please share the best quote & turnaround time.`,
  ].filter(Boolean);

  return lines.join("\n");
}

export function buildQuickTopicWhatsAppUrl(topic: string): string {
  const msg = `Hello ${BUSINESS_CONFIG.name}, I would like an enquiry & quote for: ${topic}. Please share pricing and turnaround details.`;
  return buildWhatsAppDeepLink(msg);
}

export async function sendWhatsAppCloudNotification(
  payload: WhatsAppEnquiryPayload
): Promise<{ sent: boolean; reason?: string }> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const recipient = (
    process.env.OWNER_WHATSAPP_RECIPIENT || BUSINESS_CONFIG.whatsappNumber
  ).replace(/\D/g, "");

  if (!phoneNumberId || !accessToken) {
    return {
      sent: false,
      reason: "Meta WhatsApp Cloud API credentials not configured (using wa.me deep link).",
    };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: recipient,
          type: "text",
          text: {
            preview_url: false,
            body: [
              `New Website Enquiry [${payload.refCode}]`,
              `Customer: ${payload.name} (${payload.phone})`,
              `Item: ${payload.itemName}`,
              payload.dimensions ? `Size: ${payload.dimensions}` : "",
              payload.quantity ? `Qty: ${payload.quantity}` : "",
              payload.message ? `Notes: ${payload.message}` : "",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return { sent: false, reason: `Cloud API error ${response.status}: ${errText}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Unknown Cloud API error",
    };
  }
}

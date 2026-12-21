export const OFFICIAL_WHATSAPP_NUMBER = '5562999035313';

/**
 * Builds an official TF Hub WhatsApp link with a pre-filled editable message.
 */
export function buildWhatsAppUrl(message, phone = OFFICIAL_WHATSAPP_NUMBER) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a dynamic WhatsApp link for a specific portfolio project.
 */
export function buildProjectWhatsAppUrl(projectName, phone = OFFICIAL_WHATSAPP_NUMBER) {
  const safeName = (projectName || 'da TF HUB').trim();
  const message = `Olá! Estava conhecendo o portfólio da TF HUB e gostei do projeto ${safeName}.

Gostaria de conversar sobre a possibilidade de desenvolver algo semelhante para mim.

Poderiam me passar mais informações?`;
  return buildWhatsAppUrl(message, phone);
}

/**
 * Builds a dynamic WhatsApp link for a specific service inquiry.
 */
export function buildServiceWhatsAppUrl(serviceName, phone = OFFICIAL_WHATSAPP_NUMBER) {
  const safeName = (serviceName || 'seus serviços').trim();
  const message = `Olá! Estava navegando no site da TF HUB e tenho interesse no serviço "${safeName}".

Gostaria de receber mais informações e conversar sobre um orçamento.`;
  return buildWhatsAppUrl(message, phone);
}

/**
 * Builds a general WhatsApp contact link.
 */
export function buildGeneralWhatsAppUrl(
  message = 'Olá! Estou no site da TF HUB e gostaria de conversar com a equipe.',
  phone = OFFICIAL_WHATSAPP_NUMBER
) {
  return buildWhatsAppUrl(message, phone);
}

/**
 * Converts a YouTube watch/share URL to an embeddable URL, or returns null if not YouTube.
 */
export function getYouTubeEmbedUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const match = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

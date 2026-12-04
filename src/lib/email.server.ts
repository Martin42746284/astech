import nodemailer from "nodemailer";

type QuoteNotification = {
  id: number;
  to: string;
  name: string;
  phone: string;
  email: string | null;
  projectType: string;
  location: string | null;
  budget: string | null;
  surface: string | null;
  message: string;
  attachment: string | null;
  attachmentName: string | null;
};

function getAttachment(dataUrl: string, name: string | null) {
  const match = /^data:(application\/pdf|image\/webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  const contentType = match?.[1];
  const encoded = match?.[2];
  if (!contentType || !encoded) throw new Error("Unsupported quote attachment format");

  return {
    filename: (name || "piece-jointe").replace(/[^\w.-]/g, "_"),
    content: Buffer.from(encoded, "base64"),
    contentType,
  };
}

export async function sendQuoteNotification(quote: QuoteNotification) {
  const sender = process.env.GMAIL_USER?.trim();
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!sender || !appPassword) throw new Error("Gmail sender credentials are not configured");

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: sender, pass: appPassword },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

  const lines = [
    `Demande de devis ASTECH #${quote.id}`,
    "",
    `Nom : ${quote.name}`,
    `Téléphone : ${quote.phone}`,
    `E-mail : ${quote.email || "Non renseigné"}`,
    `Type de projet : ${quote.projectType}`,
    `Localisation : ${quote.location || "Non renseignée"}`,
    `Budget : ${quote.budget || "Non renseigné"}`,
    `Surface : ${quote.surface || "Non renseignée"}`,
    "",
    "Message :",
    quote.message,
    quote.attachmentName ? `\nPièce jointe : ${quote.attachmentName}` : "",
  ];

  await transporter.sendMail({
    from: { name: "ASTECH – Demandes de devis", address: sender },
    to: quote.to,
    replyTo: quote.email || undefined,
    subject: `Nouvelle demande de devis ASTECH #${quote.id}`,
    text: lines.join("\n"),
    attachments: quote.attachment ? [getAttachment(quote.attachment, quote.attachmentName)] : [],
  });
}

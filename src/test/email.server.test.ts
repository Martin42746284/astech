import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createTransport: vi.fn(),
  sendMail: vi.fn(),
}));

vi.mock("nodemailer", () => ({
  default: { createTransport: mocks.createTransport },
}));

import { sendQuoteNotification } from "../lib/email.server";

describe("sendQuoteNotification", () => {
  beforeEach(() => {
    vi.stubEnv("GMAIL_USER", "martin.manampisoa42@gmail.com");
    vi.stubEnv("GMAIL_APP_PASSWORD", "application-password");
    mocks.sendMail.mockResolvedValue({});
    mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("sends the quote details, reply address, and uploaded attachment", async () => {
    await sendQuoteNotification({
      id: 17,
      to: "rjustmiravo@gmail.com",
      name: "Jean Rakoto",
      phone: "+261 32 00 000 00",
      email: "jean@example.com",
      projectType: "maison",
      location: "Nosy Be",
      budget: "1000000 Ar",
      surface: "80 m²",
      message: "Je souhaite construire une maison.",
      attachment: `data:application/pdf;base64,${Buffer.from("plan").toString("base64")}`,
      attachmentName: "plan-maison.pdf",
    });

    expect(mocks.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.gmail.com",
        auth: { user: "martin.manampisoa42@gmail.com", pass: "application-password" },
      }),
    );
    expect(mocks.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "rjustmiravo@gmail.com",
        replyTo: "jean@example.com",
        subject: "Nouvelle demande de devis ASTECH #17",
        text: expect.stringContaining("Je souhaite construire une maison."),
        attachments: [
          expect.objectContaining({
            filename: "plan-maison.pdf",
            content: Buffer.from("plan"),
            contentType: "application/pdf",
          }),
        ],
      }),
    );
  });

  it("fails explicitly when Gmail credentials are not configured", async () => {
    vi.stubEnv("GMAIL_APP_PASSWORD", "");

    await expect(
      sendQuoteNotification({
        id: 18,
        to: "rjustmiravo@gmail.com",
        name: "Jean Rakoto",
        phone: "+261 32 00 000 00",
        email: null,
        projectType: "maison",
        location: null,
        budget: null,
        surface: null,
        message: "Je souhaite construire une maison.",
        attachment: null,
        attachmentName: null,
      }),
    ).rejects.toThrow("Gmail sender credentials are not configured");
    expect(mocks.createTransport).not.toHaveBeenCalled();
  });
});

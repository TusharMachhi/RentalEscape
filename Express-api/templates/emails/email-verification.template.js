const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export const emailVerificationTemplate = ({ name, verificationUrl }) => ({
  subject: "Verify your new EscapeRental email",
  html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1b2824"><div style="background:#146b55;color:white;padding:18px 24px;border-radius:14px 14px 0 0;font-size:20px;font-weight:bold">EscapeRental</div><div style="padding:24px;border:1px solid #e4e9e4;border-top:0;border-radius:0 0 14px 14px"><p>Hello ${escapeHtml(name || "there")},</p><h1 style="font-size:22px">Verify your new email</h1><p>Confirm that you own this email address to update your EscapeRental account. The link expires in 15 minutes.</p><p style="margin:28px 0"><a href="${escapeHtml(verificationUrl)}" style="background:#146b55;color:#fff;padding:13px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Verify email</a></p><p>If you didn't request this change, ignore this message. Your current email remains on your account.</p></div></div>`,
});

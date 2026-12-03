const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

export const passwordResetTemplate = ({ name, resetUrl }) => ({
  subject: "Reset your EscapeRental password",
  html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1b2824"><div style="background:#146b55;color:white;padding:18px 24px;border-radius:14px 14px 0 0;font-size:20px;font-weight:bold">EscapeRental</div><div style="padding:24px;border:1px solid #e4e9e4;border-top:0;border-radius:0 0 14px 14px"><p>Hello ${escapeHtml(name || "there")},</p><h1 style="font-size:22px">Reset your password</h1><p>We received a request to reset your EscapeRental password. Use the secure link below within 15 minutes.</p><p style="margin:28px 0"><a href="${escapeHtml(resetUrl)}" style="background:#146b55;color:#fff;padding:13px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Reset password</a></p><p>If you didn't request this, ignore this email. Your password will remain unchanged.</p><p style="color:#738079;font-size:12px">For your security, this link can only be used once.</p></div></div>`,
});

const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
export const passwordChangedTemplate = ({ name }) => ({
  subject: "Your EscapeRental password was changed",
  html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1b2824"><div style="background:#146b55;color:white;padding:18px 24px;border-radius:14px 14px 0 0;font-size:20px;font-weight:bold">EscapeRental</div><div style="padding:24px;border:1px solid #e4e9e4;border-top:0;border-radius:0 0 14px 14px"><p>Hello ${escapeHtml(name || "there")},</p><h1 style="font-size:22px">Password changed</h1><p>Your EscapeRental password was changed. All existing sessions have been signed out.</p><p>If you did not make this change, contact EscapeRental support immediately.</p></div></div>`,
});

export default function ChangeEmailForm({ email, password, onEmailChange, onPasswordChange, onSubmit, busy }) {
  return (
    <form className="space-y-4 rounded-2xl border bg-white p-6" onSubmit={onSubmit}>
      <h2 className="font-semibold">Change email</h2>
      <p className="text-sm text-gray-600">Your current email stays active until you verify the new address.</p>
      <label className="block space-y-1 text-sm">New email<input className="w-full rounded-lg border px-3 py-2" type="email" required value={email} onChange={(event) => onEmailChange(event.target.value)} /></label>
      <label className="block space-y-1 text-sm">Confirm with password<input className="w-full rounded-lg border px-3 py-2" type="password" required minLength={8} value={password} onChange={(event) => onPasswordChange(event.target.value)} /></label>
      <button type="submit" disabled={busy} className="rounded-lg border px-4 py-2.5 text-sm disabled:opacity-50">{busy ? "Sending…" : "Send verification link"}</button>
    </form>
  );
}

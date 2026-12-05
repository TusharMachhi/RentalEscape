export default function ProfileDetailsForm({ user, value, onChange, onSubmit, busy }) {
  const address = user.address?.[0] || {};
  const fields = [
    ["userName", "Display name", user.userName, 50, true],
    ["firstName", "First name", user.firstName],
    ["lastName", "Last name", user.lastName],
    ["phone", "Phone", user.phone],
    ["addressLine1", "Address", address.addressLine1],
    ["city", "City", address.city],
    ["state", "State", address.state],
    ["country", "Country", address.country || "India"],
    ["postalCode", "Postal code", address.postalCode],
  ];
  const change = (event) =>
    onChange((current) => ({ ...current, [event.target.name]: event.target.value }));

  return (
    <form className="space-y-4 rounded-2xl border bg-white p-6" onSubmit={onSubmit}>
      <h2 className="font-semibold">Personal information</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([name, label, initial, maxLength = 100, required = false]) => (
          <label key={name} className="space-y-1 text-sm">
            {label}
            <input className="w-full rounded-lg border px-3 py-2" name={name} maxLength={maxLength} required={required} value={value[name] ?? initial ?? ""} onChange={change} />
          </label>
        ))}
        <label className="space-y-1 text-sm">Email<input className="w-full rounded-lg border bg-slate-50 px-3 py-2" disabled value={user.email} /></label>
      </div>
      <button type="submit" disabled={busy} className="rounded-lg bg-rose-500 px-4 py-2.5 font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

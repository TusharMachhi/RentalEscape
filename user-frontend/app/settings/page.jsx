import Link from "next/link";
export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-5 py-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          ACCOUNT SETTINGS
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Settings</h1>
      </header>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6">
        <div>
          <h2 className="font-semibold">Password and security</h2>
          <p className="mt-1 text-sm text-gray-600">
            Change your password or review your profile details.
          </p>
        </div>
        <Link
          className="rounded-lg border px-4 py-2 text-sm"
          href="/change-password"
        >
          Change password
        </Link>
      </section>
      <Link className="text-sm underline" href="/profile">
        Manage profile
      </Link>
    </main>
  );
}

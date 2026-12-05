"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { useProfileActions } from "@/features/profile/hooks/useProfileActions";
import ProfilePhotoPanel from "@/features/profile/components/ProfilePhotoPanel";
import ProfileDetailsForm from "@/features/profile/components/ProfileDetailsForm";
import ChangeEmailForm from "@/features/profile/components/ChangeEmailForm";

export default function ProfilePage() {
  const router = useRouter();
  const userQuery = useCurrentUser();
  const actions = useProfileActions();
  const [form, setForm] = useState({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const user = userQuery.data;
  const busy = Object.values(actions).some((mutation) => mutation.isPending);

  useEffect(() => {
    if (userQuery.error?.response?.status === 401) router.replace("/login");
  }, [userQuery.error, router]);

  const updateProfile = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await actions.updateProfile.mutateAsync({
        userName: form.userName ?? user.userName,
        firstName: form.firstName ?? user.firstName ?? "",
        lastName: form.lastName ?? user.lastName ?? "",
        phone: form.phone ?? user.phone ?? "",
        address: [
          {
            ...(user.address?.[0] || {}),
            addressLine1: form.addressLine1 ?? user.address?.[0]?.addressLine1 ?? "",
            city: form.city ?? user.address?.[0]?.city ?? "",
            state: form.state ?? user.address?.[0]?.state ?? "",
            country: form.country ?? user.address?.[0]?.country ?? "India",
            postalCode: form.postalCode ?? user.address?.[0]?.postalCode ?? "",
          },
        ],
      });
      setMessage("Profile saved.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update profile.");
    }
  };

  const uploadPhoto = async (file) => {
    setError("");
    setMessage("");
    try {
      await actions.uploadAvatar.mutateAsync(file);
      setMessage("Profile photo saved.");
      return true;
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not upload profile photo.");
      return false;
    }
  };

  const removePhoto = async () => {
    setError("");
    setMessage("");
    try {
      await actions.removeAvatar.mutateAsync();
      setMessage("Profile photo removed.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not remove photo.");
    }
  };

  const requestEmailChange = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await actions.requestEmailChange.mutateAsync({ email, password });
      setMessage("Verification link sent. Check the new email inbox.");
      setEmail("");
      setPassword("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not send verification email.");
    }
  };

  return (
    <main className="mx-auto min-h-[75vh] max-w-3xl space-y-5 px-5 py-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">YOUR ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-semibold">Profile</h1>
        <p className="mt-2 text-sm text-gray-600">Manage your personal details and account security.</p>
      </header>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      {message && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800" role="status">{message}</p>}
      {userQuery.isPending ? (
        <p role="status">Loading profile…</p>
      ) : user ? (
        <>
          <ProfilePhotoPanel user={user} busy={busy} onUpload={uploadPhoto} onRemove={removePhoto} />
          <ProfileDetailsForm user={user} value={form} onChange={setForm} onSubmit={updateProfile} busy={busy} />
          <ChangeEmailForm email={email} password={password} onEmailChange={setEmail} onPasswordChange={setPassword} onSubmit={requestEmailChange} busy={busy} />
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-6">
            <div><h2 className="font-semibold">Account security</h2><p className="mt-1 text-sm text-gray-600">Change your password or sign out all active sessions.</p></div>
            <Link className="rounded-lg border px-4 py-2 text-sm" href="/change-password">Change password</Link>
          </section>
        </>
      ) : userQuery.error ? (
        <p role="alert">{userQuery.error.response?.data?.message || "Sign in to view your profile."}</p>
      ) : null}
    </main>
  );
}

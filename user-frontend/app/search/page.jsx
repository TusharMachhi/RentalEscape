import { redirect } from "next/navigation";

export default async function SearchPage({ searchParams }) {
  const search = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search || {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) params.append(key, item);
    }
  }
  const query = params.toString();
  redirect(`/${query ? `?${query}` : ""}`);
}

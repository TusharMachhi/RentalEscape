import Link from "next/link";
export default function NotFound() { return <main className="auth-loading"><span className="brand-icon">E</span><h1>Page not found</h1><p>That page is not part of the host workspace.</p><Link className="button button-primary" href="/dashboard">Go to dashboard</Link></main>; }

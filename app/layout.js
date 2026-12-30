import './globals.css';
import Link from 'next/link';
export const metadata = { title: 'CloudWise', description: 'Cloud service-model and cost advisor' };
export default function Layout({ children }) {
  return (
    <html lang="en"><body>
      <nav className="no-print bg-forest text-white px-4 py-3 flex flex-wrap gap-5">
        <Link href="/" className="font-bold mr-auto">CloudWise</Link>
        <Link href="/compare">Compare</Link>
        <Link href="/how-we-decide">How we decide</Link>
      </nav>
      <main className="max-w-6xl mx-auto p-4 space-y-4">{children}</main>
    </body></html>
  );
}

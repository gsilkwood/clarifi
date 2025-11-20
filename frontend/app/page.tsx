import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-blue-100">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-blue-900 mb-4">ClariFi</h1>
        <p className="text-xl text-blue-700 mb-8">Loan Origination System & CRM Platform</p>
        <Link
          href="/auth/login"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Get Started
        </Link>
      </div>
    </main>
  );
}

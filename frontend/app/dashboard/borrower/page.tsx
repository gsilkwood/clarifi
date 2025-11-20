'use client';

import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface Loan {
  id: string;
  amount: number;
  rate: number;
  term: number;
  primaryStatus: string;
  loanProgram?: { name: string };
}

export default function BorrowerDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [stats, setStats] = useState({
    activeLoans: 0,
    totalBorrowed: 0,
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'BORROWER')) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && user.role === 'BORROWER') {
      fetchLoans();
    }
  }, [user]);

  const fetchLoans = async () => {
    try {
      const response = await axios.get('/api/loans?skip=0&take=10');
      const loansData = response.data.data || [];
      setLoans(loansData);

      const active = loansData.filter(
        (l: Loan) => !['CLOSED', 'ARCHIVED'].includes(l.primaryStatus)
      ).length;
      const total = loansData.reduce((sum: number, l: Loan) => sum + l.amount, 0);

      setStats({
        activeLoans: active,
        totalBorrowed: total,
      });
    } catch (error) {
      console.error('Failed to fetch loans:', error);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  if (!user || user.role !== 'BORROWER') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user.firstName}</p>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Active Loans</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{stats.activeLoans}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Total Borrowed</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              ${(stats.totalBorrowed / 1000).toFixed(0)}K
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">My Loans</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Loan Program
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Interest Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Term (Years)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {loan.loanProgram?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      ${(loan.amount / 1000).toFixed(0)}K
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {loan.rate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {loan.term}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          loan.primaryStatus === 'CLOSED'
                            ? 'bg-green-100 text-green-800'
                            : loan.primaryStatus === 'ARCHIVED'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {loan.primaryStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loans.length === 0 && (
              <div className="px-6 py-12 text-center text-gray-500">No loans found</div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Ready to Apply?</h3>
          <p className="text-blue-800 mb-4">
            Start a new loan application to explore financing options tailored to your needs.
          </p>
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded transition">
            Start New Application
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents</h3>
            <p className="text-gray-600 mb-4">Upload and manage your loan documents</p>
            <button className="text-blue-600 hover:text-blue-900 font-medium">
              View Documents →
            </button>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Support</h3>
            <p className="text-gray-600 mb-4">Have questions? Get help from our team</p>
            <button className="text-blue-600 hover:text-blue-900 font-medium">Contact Us →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

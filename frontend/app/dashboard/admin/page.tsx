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
  createdAt: string;
  borrower?: { companyName?: string };
  loanProgram?: { name: string };
}

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLoans: 0,
    activeLoans: 0,
    closedLoans: 0,
    totalValue: 0,
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'ADMIN')) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      fetchLoans();
    }
  }, [user]);

  const fetchLoans = async () => {
    try {
      setStatsLoading(true);
      const response = await axios.get('/api/loans?skip=0&take=10');
      const loansData = response.data.data || [];
      setLoans(loansData);

      // Calculate stats
      const total = loansData.length;
      const active = loansData.filter(
        (l: Loan) => !['CLOSED', 'ARCHIVED'].includes(l.primaryStatus)
      ).length;
      const closed = loansData.filter((l: Loan) => l.primaryStatus === 'CLOSED').length;
      const totalValue = loansData.reduce((sum: number, l: Loan) => sum + l.amount, 0);

      setStats({
        totalLoans: total,
        activeLoans: active,
        closedLoans: closed,
        totalValue,
      });
    } catch (error) {
      console.error('Failed to fetch loans:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome, {user.firstName} {user.lastName}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Total Loans</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {statsLoading ? '—' : stats.totalLoans}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Active Loans</div>
            <div className="text-3xl font-bold text-green-600 mt-2">
              {statsLoading ? '—' : stats.activeLoans}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Closed Loans</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">
              {statsLoading ? '—' : stats.closedLoans}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Total Value</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {statsLoading ? '—' : `$${(stats.totalValue / 1000000).toFixed(1)}M`}
            </div>
          </div>
        </div>

        {/* Loans Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Loans</h2>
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
                    Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {loan.loanProgram?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      ${(loan.amount / 1000).toFixed(0)}K
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {loan.rate}%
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(loan.createdAt).toLocaleDateString()}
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

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-2 gap-6">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition">
            View All Loans
          </button>
          <button className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition">
            View Reports
          </button>
        </div>
      </div>
    </div>
  );
}

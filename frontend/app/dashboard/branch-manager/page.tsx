'use client';

import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface Loan {
  id: string;
  amount: number;
  rate: number;
  primaryStatus: string;
  createdAt: string;
  loanOfficer?: { firstName: string; lastName: string };
  loanProgram?: { name: string };
}

export default function BranchManagerDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalLoans: number;
    byStatus: { [key: string]: number };
    avgLoanAmount: number;
  }>({
    totalLoans: 0,
    byStatus: {},
    avgLoanAmount: 0,
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'BRANCH_MANAGER')) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && user.role === 'BRANCH_MANAGER') {
      fetchLoans();
    }
  }, [user]);

  const fetchLoans = async () => {
    try {
      setStatsLoading(true);
      const response = await axios.get('/api/loans?skip=0&take=50');
      const loansData = response.data.data || [];
      setLoans(loansData);
      
      const byStatus: { [key: string]: number } = {};
      loansData.forEach((l: Loan) => {
        byStatus[l.primaryStatus] = (byStatus[l.primaryStatus] || 0) + 1;
      });
      
      const avgAmount = loansData.reduce((sum: number, l: Loan) => sum + l.amount, 0) / loansData.length;
      
      setStats({
        totalLoans: loansData.length,
        byStatus,
        avgLoanAmount: avgAmount,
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

  if (!user || user.role !== 'BRANCH_MANAGER') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Branch Dashboard</h1>
          <p className="text-gray-600 mt-2">Branch Performance Overview</p>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Total Loans</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {statsLoading ? '—' : stats.totalLoans}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Avg Loan Amount</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {statsLoading ? '—' : `$${(stats.avgLoanAmount / 1000).toFixed(0)}K`}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Branch Total Value</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {statsLoading ? '—' : `$${(stats.totalLoans * stats.avgLoanAmount / 1000000).toFixed(1)}M`}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Loans by Status</h2>
            <div className="space-y-3">
              {Object.entries(stats.byStatus).map(([status, count]) => (
                <div key={status} className="flex justify-between items-center">
                  <span className="text-gray-600">{status}</span>
                  <span className="text-lg font-semibold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition">
                View All Loans
              </button>
              <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded transition">
                Team Performance
              </button>
              <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded transition">
                Branch Reports
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Loan Officer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Program</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loans.slice(0, 10).map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {loan.loanOfficer?.firstName} {loan.loanOfficer?.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {loan.loanProgram?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      ${(loan.amount / 1000).toFixed(0)}K
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {loan.primaryStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

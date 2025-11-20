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

export default function LoanOfficerDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    myLoans: 0,
    inProcessing: 0,
    awaitingAction: 0,
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'LOAN_OFFICER')) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && user.role === 'LOAN_OFFICER') {
      fetchLoans();
    }
  }, [user]);

  const fetchLoans = async () => {
    try {
      setStatsLoading(true);
      const response = await axios.get(`/api/loans?skip=0&take=20&loanOfficerId=${user?.id}`);
      const loansData = response.data.data || [];
      setLoans(loansData);

      const processing = loansData.filter((l: Loan) =>
        ['APP_STARTED', 'PROCESSING', 'UNDERWRITING'].includes(l.primaryStatus)
      ).length;

      setStats({
        myLoans: loansData.length,
        inProcessing: processing,
        awaitingAction: loansData.filter((l: Loan) => l.primaryStatus === 'APP_STARTED').length,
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

  if (!user || user.role !== 'LOAN_OFFICER') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Loans</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user.firstName}</p>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">My Loans</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {statsLoading ? '—' : stats.myLoans}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">In Processing</div>
            <div className="text-3xl font-bold text-orange-600 mt-2">
              {statsLoading ? '—' : stats.inProcessing}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-500 text-sm font-medium">Awaiting Action</div>
            <div className="text-3xl font-bold text-red-600 mt-2">
              {statsLoading ? '—' : stats.awaitingAction}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">My Loan Portfolio</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Borrower
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Program
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {loan.borrower?.companyName || 'Unknown'}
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button className="text-blue-600 hover:text-blue-900 font-medium">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loans.length === 0 && (
              <div className="px-6 py-12 text-center text-gray-500">No loans assigned</div>
            )}
          </div>
        </div>

        <div className="mt-8">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition">
            Create New Loan Application
          </button>
        </div>
      </div>
    </div>
  );
}

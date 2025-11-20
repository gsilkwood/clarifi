'use client';

import { useState } from 'react';
import axios from 'axios';

interface LoanStatusTransitionProps {
  loanId: string;
  currentStatus: string;
  onStatusChange?: (newStatus: string) => void;
}

const validTransitions: { [key: string]: string[] } = {
  LEAD: ['APP_STARTED'],
  APP_STARTED: ['COMPLETED_APP', 'LEAD'],
  COMPLETED_APP: ['PRE_APPROVED', 'APP_STARTED'],
  PRE_APPROVED: ['PROCESSING', 'COMPLETED_APP'],
  PROCESSING: ['UNDERWRITING', 'PRE_APPROVED'],
  UNDERWRITING: ['CLEAR_TO_CLOSE', 'PROCESSING'],
  CLEAR_TO_CLOSE: ['CLOSING', 'UNDERWRITING'],
  CLOSING: ['CLOSED', 'CLEAR_TO_CLOSE'],
  CLOSED: ['SERVICING', 'ARCHIVED'],
  SERVICING: ['ARCHIVED'],
  ARCHIVED: [],
};

const statusLabels: { [key: string]: string } = {
  LEAD: 'Lead',
  APP_STARTED: 'Application Started',
  COMPLETED_APP: 'Completed Application',
  PRE_APPROVED: 'Pre-Approved',
  PROCESSING: 'Processing',
  UNDERWRITING: 'Underwriting',
  CLEAR_TO_CLOSE: 'Clear to Close',
  CLOSING: 'Closing',
  CLOSED: 'Closed',
  SERVICING: 'Servicing',
  ARCHIVED: 'Archived',
};

export default function LoanStatusTransition({
  loanId,
  currentStatus,
  onStatusChange,
}: LoanStatusTransitionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableTransitions = validTransitions[currentStatus] || [];

  const handleTransition = async (newStatus: string) => {
    try {
      setIsLoading(true);
      setError(null);

      await axios.post(`/api/loans/${loanId}/transition`, {
        newStatus,
      });

      onStatusChange?.(newStatus);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Update Loan Status</h3>

      <div className="mb-6">
        <p className="text-sm text-gray-600 mb-2">Current Status:</p>
        <div className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-semibold">
          {statusLabels[currentStatus]}
        </div>
      </div>

      {availableTransitions.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">Available Actions:</p>
          {availableTransitions.map((transition) => (
            <button
              key={transition}
              onClick={() => handleTransition(transition)}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Updating...' : `Move to ${statusLabels[transition]}`}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-600 italic">No transitions available for this status</p>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}

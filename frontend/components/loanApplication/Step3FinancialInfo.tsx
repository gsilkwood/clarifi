'use client';

import { useLoanApplicationStore } from '@/stores/loanApplicationStore';

export default function Step3FinancialInfo() {
  const { step3, updateStep3 } = useLoanApplicationStore();

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Financial Information</h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Credit Score *</label>
          <input
            type="number"
            value={step3.creditScore || ''}
            onChange={(e) => updateStep3({ creditScore: parseFloat(e.target.value) || 0 })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="700-850"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Annual Income *</label>
          <input
            type="number"
            value={step3.annualIncome || ''}
            onChange={(e) => updateStep3({ annualIncome: parseFloat(e.target.value) || 0 })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="50000"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Employment Type</label>
          <select
            value={step3.employment}
            onChange={(e) => updateStep3({ employment: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="">Select...</option>
            <option value="W-2">W-2 Employee</option>
            <option value="Self-Employed">Self-Employed</option>
            <option value="1099">1099 Contractor</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Years of Employment
          </label>
          <input
            type="number"
            value={step3.employmentYears || ''}
            onChange={(e) => updateStep3({ employmentYears: parseFloat(e.target.value) || 0 })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}

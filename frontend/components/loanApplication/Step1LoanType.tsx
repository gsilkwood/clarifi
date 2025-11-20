'use client';

import { useLoanApplicationStore } from '@/stores/loanApplicationStore';

export default function Step1LoanType() {
  const { step1, updateStep1 } = useLoanApplicationStore();

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">What type of loan do you need?</h2>

      {/* Loan Type Selection */}
      <div className="mb-8">
        <label className="block text-lg font-medium text-gray-700 mb-4">Loan Type *</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => updateStep1({ loanType: 'REAL_ESTATE' })}
            className={`p-4 border-2 rounded-lg transition font-semibold ${
              'REAL_ESTATE' === step1.loanType
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            Real Estate
          </button>
          <button
            onClick={() => updateStep1({ loanType: 'BUSINESS' })}
            className={`p-4 border-2 rounded-lg transition font-semibold ${
              'BUSINESS' === step1.loanType
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            Business
          </button>
        </div>
      </div>

      {/* Loan Purpose */}
      <div className="mb-8">
        <label className="block text-lg font-medium text-gray-700 mb-2">Loan Purpose *</label>
        <textarea
          value={step1.loanPurpose}
          onChange={(e) => updateStep1({ loanPurpose: e.target.value })}
          placeholder="Describe the purpose of your loan..."
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          rows={4}
        />
      </div>

      {/* Estimated Amount */}
      <div className="mb-8">
        <label className="block text-lg font-medium text-gray-700 mb-2">
          Estimated Loan Amount *
        </label>
        <div className="relative">
          <span className="absolute left-3 top-3 text-gray-500 text-lg">$</span>
          <input
            type="number"
            value={step1.estimatedAmount || ''}
            onChange={(e) => updateStep1({ estimatedAmount: parseFloat(e.target.value) || 0 })}
            placeholder="0"
            className="w-full pl-8 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">Enter the amount you wish to borrow</p>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Loan Type Information</h3>
        {step1.loanType === 'REAL_ESTATE' && (
          <p className="text-blue-800 text-sm">
            Real estate loans are used for property purchases, refinancing, home equity lines of
            credit, and construction projects.
          </p>
        )}
        {step1.loanType === 'BUSINESS' && (
          <p className="text-blue-800 text-sm">
            Business loans support working capital, equipment purchases, expansion, and other
            operational needs.
          </p>
        )}
        {!step1.loanType && (
          <p className="text-blue-800 text-sm">
            Select a loan type to get started. We'll guide you through the application process.
          </p>
        )}
      </div>
    </div>
  );
}

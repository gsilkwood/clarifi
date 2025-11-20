'use client';

import { useLoanApplicationStore } from '@/stores/loanApplicationStore';

export default function Step5LoanTerms() {
  const { step5, updateStep5 } = useLoanApplicationStore();

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Loan Terms</h2>
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Desired Loan Term (months) *
        </label>
        <select
          value={step5.desiredTermMonths}
          onChange={(e) => updateStep5({ desiredTermMonths: parseInt(e.target.value) })}
          className="w-full p-3 border border-gray-300 rounded-lg"
        >
          <option value={120}>10 years (120 months)</option>
          <option value={180}>15 years (180 months)</option>
          <option value={240}>20 years (240 months)</option>
          <option value={360}>30 years (360 months)</option>
        </select>
      </div>
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
        <textarea
          value={step5.additionalNotes}
          onChange={(e) => updateStep5({ additionalNotes: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-lg"
          rows={4}
          placeholder="Any additional information..."
        />
      </div>
    </div>
  );
}

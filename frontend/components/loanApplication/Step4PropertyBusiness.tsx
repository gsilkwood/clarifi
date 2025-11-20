'use client';

import { useLoanApplicationStore } from '@/stores/loanApplicationStore';

export default function Step4PropertyBusiness() {
  const { step1, step4, updateStep4 } = useLoanApplicationStore();

  if (step1.loanType === 'REAL_ESTATE') {
    return (
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Property Details</h2>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Property Address *</label>
          <input
            type="text"
            value={step4.propertyAddress || ''}
            onChange={(e) => updateStep4({ propertyAddress: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estimated Property Value *
          </label>
          <input
            type="number"
            value={step4.propertyValue || ''}
            onChange={(e) => updateStep4({ propertyValue: parseFloat(e.target.value) || 0 })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
      </div>
    );
  }

  if (step1.loanType === 'BUSINESS') {
    return (
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Business Details</h2>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Business Type *</label>
          <input
            type="text"
            value={step4.businessType || ''}
            onChange={(e) => updateStep4({ businessType: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Years in Operation *
          </label>
          <input
            type="number"
            value={step4.businessYearsInOperation || ''}
            onChange={(e) =>
              updateStep4({ businessYearsInOperation: parseFloat(e.target.value) || 0 })
            }
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
      </div>
    );
  }

  return <p>Please select a loan type first</p>;
}

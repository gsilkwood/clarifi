'use client';

import { useLoanApplicationStore } from '@/stores/loanApplicationStore';

export default function Step6Agreement() {
  const { step6, updateStep6 } = useLoanApplicationStore();

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Agreement & Consent</h2>

      <div className="space-y-4 mb-8">
        <div className="flex items-start">
          <input
            type="checkbox"
            checked={step6.agreeToTerms}
            onChange={(e) => updateStep6({ agreeToTerms: e.target.checked })}
            className="mt-1 w-4 h-4 rounded border-gray-300"
          />
          <label className="ml-3 text-sm text-gray-700">
            I agree to the loan terms and conditions *
          </label>
        </div>

        <div className="flex items-start">
          <input
            type="checkbox"
            checked={step6.agreeToDataSharing}
            onChange={(e) => updateStep6({ agreeToDataSharing: e.target.checked })}
            className="mt-1 w-4 h-4 rounded border-gray-300"
          />
          <label className="ml-3 text-sm text-gray-700">
            I consent to data sharing with credit bureaus
          </label>
        </div>

        <div className="flex items-start">
          <input
            type="checkbox"
            checked={step6.authorizeBackgroundCheck}
            onChange={(e) => updateStep6({ authorizeBackgroundCheck: e.target.checked })}
            className="mt-1 w-4 h-4 rounded border-gray-300"
          />
          <label className="ml-3 text-sm text-gray-700">
            I authorize background and credit checks *
          </label>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-blue-900 mb-2">By submitting this application:</h3>
        <ul className="text-blue-800 text-sm space-y-1">
          <li>• You certify that all information provided is accurate and truthful</li>
          <li>• You authorize us to contact you about your application</li>
          <li>• You understand credit checks will be performed</li>
          <li>• You agree to our terms of service and privacy policy</li>
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800 text-sm">
          <strong>Note:</strong> This is the final step. Once submitted, your application will be
          reviewed by our lending team. You'll receive updates via email.
        </p>
      </div>
    </div>
  );
}

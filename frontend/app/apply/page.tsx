'use client';

import { useLoanApplicationStore } from '@/stores/loanApplicationStore';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import api from '@/lib/api';
import Step1LoanType from '@/components/loanApplication/Step1LoanType';
import Step2PersonalInfo from '@/components/loanApplication/Step2PersonalInfo';
import Step3FinancialInfo from '@/components/loanApplication/Step3FinancialInfo';
import Step4PropertyBusiness from '@/components/loanApplication/Step4PropertyBusiness';
import Step5LoanTerms from '@/components/loanApplication/Step5LoanTerms';
import Step6Agreement from '@/components/loanApplication/Step6Agreement';

export default function LoanApplicationPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { currentStep, setCurrentStep, canProceedToNextStep, step1, step2, step3, step4, step5, step6 } = useLoanApplicationStore();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNext = () => {
    if (canProceedToNextStep() && currentStep < 6) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmit = async () => {
    if (currentStep === 6 && canProceedToNextStep()) {
      const payload = { step1, step2, step3, step4, step5, step6 };
      try {
        const res = await api.post('/api/loans/applications', payload);
        const loanId = res.data?.loan?.id;
        router.push('/dashboard/borrower');
      } catch (_err) { void 0; }
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Loan Application</h1>
          <p className="text-gray-600 mt-2">Step {currentStep} of 6</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <div
                key={step}
                className={`flex-1 h-2 mx-1 rounded-full ${
                  step <= currentStep ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Loan Type</span>
            <span>Personal</span>
            <span>Financial</span>
            <span>Property</span>
            <span>Terms</span>
            <span>Agreement</span>
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          {currentStep === 1 && <Step1LoanType />}
          {currentStep === 2 && <Step2PersonalInfo />}
          {currentStep === 3 && <Step3FinancialInfo />}
          {currentStep === 4 && <Step4PropertyBusiness />}
          {currentStep === 5 && <Step5LoanTerms />}
          {currentStep === 6 && <Step6Agreement />}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
              currentStep === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
            }`}
          >
            Previous
          </button>

          {currentStep < 6 ? (
            <button
              onClick={handleNext}
              disabled={!canProceedToNextStep()}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
                canProceedToNextStep()
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-blue-300 text-white cursor-not-allowed'
              }`}
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceedToNextStep()}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
                canProceedToNextStep()
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-green-300 text-white cursor-not-allowed'
              }`}
            >
              Submit Application
            </button>
          )}
        </div>

        {/* Help Text */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            Need help?{' '}
            <button className="text-blue-600 hover:text-blue-900">Contact support</button>
          </p>
        </div>
      </div>
    </div>
  );
}

import { create } from 'zustand';

export interface ApplicationStep1 {
  loanType: 'REAL_ESTATE' | 'BUSINESS' | '';
  loanPurpose: string;
  estimatedAmount: number;
}

export interface ApplicationStep2 {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  ssn: string;
}

export interface ApplicationStep3 {
  creditScore: number;
  annualIncome: number;
  employment: string;
  employmentYears: number;
}

export interface ApplicationStep4 {
  propertyAddress?: string;
  propertyValue?: number;
  businessType?: string;
  businessYearsInOperation?: number;
}

export interface ApplicationStep5 {
  desiredTermMonths: number;
  preferredRate?: number;
  additionalNotes: string;
}

export interface ApplicationStep6 {
  agreeToTerms: boolean;
  agreeToDataSharing: boolean;
  authorizeBackgroundCheck: boolean;
}

interface LoanApplicationState {
  currentStep: number;
  step1: ApplicationStep1;
  step2: ApplicationStep2;
  step3: ApplicationStep3;
  step4: ApplicationStep4;
  step5: ApplicationStep5;
  step6: ApplicationStep6;

  setCurrentStep: (step: number) => void;
  updateStep1: (data: Partial<ApplicationStep1>) => void;
  updateStep2: (data: Partial<ApplicationStep2>) => void;
  updateStep3: (data: Partial<ApplicationStep3>) => void;
  updateStep4: (data: Partial<ApplicationStep4>) => void;
  updateStep5: (data: Partial<ApplicationStep5>) => void;
  updateStep6: (data: Partial<ApplicationStep6>) => void;
  resetForm: () => void;
  canProceedToNextStep: () => boolean;
}

const initialStep1: ApplicationStep1 = {
  loanType: '',
  loanPurpose: '',
  estimatedAmount: 0,
};

const initialStep2: ApplicationStep2 = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  ssn: '',
};

const initialStep3: ApplicationStep3 = {
  creditScore: 0,
  annualIncome: 0,
  employment: '',
  employmentYears: 0,
};

const initialStep4: ApplicationStep4 = {
  propertyAddress: '',
  propertyValue: 0,
  businessType: '',
  businessYearsInOperation: 0,
};

const initialStep5: ApplicationStep5 = {
  desiredTermMonths: 360,
  preferredRate: 0,
  additionalNotes: '',
};

const initialStep6: ApplicationStep6 = {
  agreeToTerms: false,
  agreeToDataSharing: false,
  authorizeBackgroundCheck: false,
};

export const useLoanApplicationStore = create<LoanApplicationState>((set, get) => ({
  currentStep: 1,
  step1: initialStep1,
  step2: initialStep2,
  step3: initialStep3,
  step4: initialStep4,
  step5: initialStep5,
  step6: initialStep6,

  setCurrentStep: (step: number) => set({ currentStep: step }),

  updateStep1: (data: Partial<ApplicationStep1>) =>
    set((state) => ({
      step1: { ...state.step1, ...data },
    })),

  updateStep2: (data: Partial<ApplicationStep2>) =>
    set((state) => ({
      step2: { ...state.step2, ...data },
    })),

  updateStep3: (data: Partial<ApplicationStep3>) =>
    set((state) => ({
      step3: { ...state.step3, ...data },
    })),

  updateStep4: (data: Partial<ApplicationStep4>) =>
    set((state) => ({
      step4: { ...state.step4, ...data },
    })),

  updateStep5: (data: Partial<ApplicationStep5>) =>
    set((state) => ({
      step5: { ...state.step5, ...data },
    })),

  updateStep6: (data: Partial<ApplicationStep6>) =>
    set((state) => ({
      step6: { ...state.step6, ...data },
    })),

  resetForm: () =>
    set({
      currentStep: 1,
      step1: initialStep1,
      step2: initialStep2,
      step3: initialStep3,
      step4: initialStep4,
      step5: initialStep5,
      step6: initialStep6,
    }),

  canProceedToNextStep: () => {
    const state = get();
    switch (state.currentStep) {
      case 1:
        return state.step1.loanType !== '' && state.step1.estimatedAmount > 0;
      case 2:
        return (
          state.step2.firstName !== '' &&
          state.step2.lastName !== '' &&
          state.step2.email !== '' &&
          state.step2.phone !== ''
        );
      case 3:
        return state.step3.creditScore > 0 && state.step3.annualIncome > 0;
      case 4:
        return state.step1.loanType === 'REAL_ESTATE'
          ? state.step4.propertyAddress !== '' && state.step4.propertyValue! > 0
          : state.step4.businessType !== '' && state.step4.businessYearsInOperation! > 0;
      case 5:
        return state.step5.desiredTermMonths > 0;
      case 6:
        return state.step6.agreeToTerms && state.step6.authorizeBackgroundCheck;
      default:
        return false;
    }
  },
}));

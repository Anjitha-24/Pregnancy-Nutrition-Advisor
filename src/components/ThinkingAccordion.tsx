import React from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2, Search, ShieldCheck, Heart } from 'lucide-react';

interface ThinkingAccordionProps {
  steps: string[];
  currentStepIndex: number;
  isLoading: boolean;
}

export default function ThinkingAccordion({ steps, currentStepIndex, isLoading }: ThinkingAccordionProps) {
  if (!isLoading && steps.length === 0) return null;

  return (
    <div className="border border-[#E8E4DF] rounded-2xl bg-[#F9F8F6] p-4 mb-6 shadow-sm overflow-hidden" id="thinking-accordion">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E8E4DF]">
        <h4 className="font-serif text-sm font-semibold text-[#4A5D54] flex items-center gap-2">
          {isLoading ? (
            <Loader2 className="h-4 w-4 text-[#A67D71] animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-[#8DAA9D]" />
          )}
          Trust Engine Pipeline (Analyzing Guidance)
        </h4>
        <span className="font-mono text-xs text-[#8C8882]">
          {isLoading ? `Phase ${currentStepIndex + 1} of ${steps.length}` : 'Completed'}
        </span>
      </div>

      <div className="space-y-3">
        {steps.map((step, idx) => {
          const isDone = idx < currentStepIndex || (!isLoading && steps.length > 0);
          const isActive = idx === currentStepIndex && isLoading;
          const isPending = idx > currentStepIndex && isLoading;

          // Deduce icon based on step name
          let StepIcon = Search;
          if (step.toLowerCase().includes('safety') || step.toLowerCase().includes('allergy')) {
            StepIcon = ShieldCheck;
          } else if (step.toLowerCase().includes('generate') || step.toLowerCase().includes('nutrient') || step.toLowerCase().includes('calcium')) {
            StepIcon = Heart;
          }

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.05 }}
              className={`flex items-start gap-3 p-2 rounded-lg transition-colors ${
                isActive ? 'bg-[#FDF1EE] border-l-2 border-[#A67D71]' : 'bg-transparent'
              }`}
            >
              <div className="mt-0.5">
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 text-[#8DAA9D]" />
                ) : isActive ? (
                  <Loader2 className="h-4 w-4 text-[#A67D71] animate-spin" />
                ) : (
                  <StepIcon className="h-4 w-4 text-[#8C8882] opacity-40" />
                )}
              </div>
              <div className="flex-1">
                <p className={`font-sans text-xs font-medium ${
                  isDone ? 'text-[#8C8882] line-through opacity-70' : isActive ? 'text-[#3D3B38]' : 'text-[#8C8882]'
                }`}>
                  {step}
                </p>
                {isActive && (
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="h-1 bg-[#F4EBE8] mt-1.5 rounded-full overflow-hidden"
                  >
                    <div className="h-full bg-[#A67D71] w-1/3" />
                  </motion.div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

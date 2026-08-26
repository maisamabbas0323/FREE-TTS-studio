/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Type, Mic, Sparkles, ArrowRight, X } from 'lucide-react';

interface OnboardingProps {
  isOpen: boolean;
  onClose: () => void;
}

const steps = [
  {
    icon: Type,
    title: 'Write Your Script',
    description: 'Type or paste any text — a commercial, audiobook chapter, podcast intro, or narration.',
    color: 'from-indigo-500/20 to-cyan-500/20',
    iconColor: 'text-indigo-400',
    border: 'border-indigo-500/15'
  },
  {
    icon: Mic,
    title: 'Choose Voice & Style',
    description: 'Select a voice, narrator mode, speed, and optional delivery tuning instructions.',
    color: 'from-amber-500/20 to-rose-500/20',
    iconColor: 'text-amber-400',
    border: 'border-amber-500/15'
  },
  {
    icon: Sparkles,
    title: 'Generate Speech',
    description: 'Click Generate or press Ctrl+Enter to synthesize your voice-over instantly.',
    color: 'from-emerald-500/20 to-teal-500/20',
    iconColor: 'text-emerald-400',
    border: 'border-emerald-500/15'
  }
];

export const Onboarding: React.FC<OnboardingProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="glass rounded-3xl max-w-lg w-full p-8 border border-white/10 shadow-2xl relative"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
              aria-label="Skip onboarding"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center mb-8">
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                Welcome to FREE-TTS Studio
              </h2>
              <p className="text-xs text-white/40 mt-2">
                Create natural, high-fidelity speech in three simple steps.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + idx * 0.1, type: 'spring', damping: 20 }}
                    className={`flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5`}
                  >
                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br ${step.color} border ${step.border}`}>
                      <Icon className={`h-5 w-5 ${step.iconColor}`} />
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-white/30 font-bold">{idx + 1}</span>
                        <h3 className="text-sm font-bold text-white">{step.title}</h3>
                      </div>
                      <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{step.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-8 flex flex-col items-center gap-3"
            >
              <button
                onClick={onClose}
                className="btn-primary px-8 py-3 rounded-2xl flex items-center gap-2 text-sm font-bold shadow-xl cursor-pointer"
              >
                <span>Start Creating</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-[10px] text-white/20">
                This is a one-time welcome. You can always revisit from Settings.
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

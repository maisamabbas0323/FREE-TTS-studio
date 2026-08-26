/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';

interface GenerationProgressProps {
  isGenerating: boolean;
  currentChunk?: number;
  totalChunks?: number;
}

export const GenerationProgress: React.FC<GenerationProgressProps> = ({
  isGenerating,
  currentChunk = 0,
  totalChunks = 0
}) => {
  return (
    <AnimatePresence>
      {isGenerating && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="flex flex-col gap-2 p-4 glass rounded-2xl border border-white/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                <span className="text-[11px] font-semibold text-white/70">
                  {totalChunks > 1
                    ? `Synthesizing chunk ${currentChunk} of ${totalChunks}...`
                    : 'Synthesizing speech...'}
                </span>
              </div>
              {totalChunks > 0 && (
                <span className="text-[10px] font-mono text-white/30">
                  {Math.round((currentChunk / totalChunks) * 100)}%
                </span>
              )}
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                initial={{ width: '0%' }}
                animate={{
                  width: totalChunks > 0
                    ? `${Math.max(5, (currentChunk / totalChunks) * 100)}%`
                    : '30%'
                }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import React from 'react';

interface ProviderIconProps {
  provider: string;
  className?: string;
}

export const ProviderIcon: React.FC<ProviderIconProps> = ({ provider, className = 'h-5 w-5' }) => {
  const p = provider.toLowerCase();

  if (p === 'hexgrad' || p === 'kokoro') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 12C8 9.5 9.8 7 12 7s4 2.5 4 5-1.8 5-4 5-4-2.5-4-5z" fill="currentColor" opacity="0.2" />
        <path d="M9 10.5C9.8 9.2 10.8 8.5 12 8.5s2.2.7 3 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="12" cy="15" r="1.5" fill="currentColor" opacity="0.6" />
      </svg>
    );
  }

  if (p === 'deepgram') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7 12h2l1.5-3 2 6 1.5-3H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (p === 'google') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 6v6l4.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.3" />
      </svg>
    );
  }

  if (p === 'nvidia') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 10h4v4H6z" fill="currentColor" opacity="0.3" />
        <path d="M14 10h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M14 14h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (p === 'meta' || p === 'llama') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M4 16c0-4 3.5-8 8-8s8 4 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="9" cy="14" r="1" fill="currentColor" />
        <circle cx="15" cy="14" r="1" fill="currentColor" />
        <path d="M10 17.5c.8.8 3.2.8 4 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (p === 'deepseek') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 14c1-3 3-5 4-5s3 2 4 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="9" cy="11" r="1.2" fill="currentColor" opacity="0.4" />
        <circle cx="15" cy="11" r="1.2" fill="currentColor" opacity="0.4" />
      </svg>
    );
  }

  if (p === 'qwen') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M5 8l7-4 7 4v8l-7 4-7-4V8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M5 8l7 4 7-4M12 12v8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (p === 'openai') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (p === 'minimax') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M4 12h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 8h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M10 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="6" cy="12" r="2" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="18" cy="12" r="2" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }

  if (p === 'cohere') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M6 6h12a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Generic fallback
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 9h8M8 12h6M8 15h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
};

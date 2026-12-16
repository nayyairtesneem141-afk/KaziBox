import React, { useRef, useState } from 'react';

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  length = 6,
  value,
  onChange,
  error,
  disabled = false,
  className = '',
}) => {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const handleDigitChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = digits.slice();
      next[idx] = '';
      onChange(next.join(''));
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, length);
      onChange(pasted);
      const targetIdx = Math.min(pasted.length, length - 1);
      inputRefs.current[targetIdx]?.focus();
      return;
    }

    const next = digits.slice();
    next[idx] = cleaned;
    onChange(next.join(''));
    if (idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex items-center gap-2">
        {digits.map((digit, idx) => {
          const isFocused = focusedIndex === idx;
          return (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
              maxLength={length}
              disabled={disabled}
              value={digit}
              aria-label={`Digit ${idx + 1}`}
              onFocus={() => setFocusedIndex(idx)}
              onBlur={() => setFocusedIndex((prev) => (prev === idx ? null : prev))}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className={`h-[56px] rounded-[18px] bg-[#f0f0ed] text-center font-extrabold text-[21px] leading-[28px] text-[#262626] transition-all focus:outline-none disabled:bg-[#ededea] disabled:text-[#6b6b6b] ${
                isFocused
                  ? 'w-[47px] border-2 border-[#075065]'
                  : error
                  ? 'w-[43px] border-2 border-[#b42318]'
                  : 'w-[43px] border border-transparent'
              }`}
            />
          );
        })}
      </div>
      {error && <p className="text-sm font-medium text-[#b42318]">{error}</p>}
    </div>
  );
};

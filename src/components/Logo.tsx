import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const StudyMateLogo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
}) => {
  const iconDims =
    size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <div
        className={`${iconDims} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#EDE9FE] via-[#E0ECFF] to-[#DBEAFE] dark:from-[#26204A] dark:to-[#17284A] border border-[#D8D2FA] dark:border-[#343861] overflow-hidden shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="h-6 w-6"
        >
          <path
            d="M6.5 11.5C6.5 9.84315 7.84315 8.5 9.5 8.5H16.5C17.3284 8.5 18 9.17157 18 10V27.5C18 26.6716 17.3284 26 16.5 26H9.5C7.84315 26 6.5 24.6569 6.5 23V11.5Z"
            className="fill-[#6D5DFC] dark:fill-[#9D8FFF]"
            fillOpacity="0.9"
          />
          <path
            d="M29.5 11.5C29.5 9.84315 28.1569 8.5 26.5 8.5H19.5C18.6716 8.5 18 9.17157 18 10V27.5C18 26.6716 18.6716 26 19.5 26H26.5C28.1569 26 29.5 24.6569 29.5 23V11.5Z"
            className="fill-[#3B82F6] dark:fill-[#60A5FA]"
            fillOpacity="0.88"
          />
          <path
            d="M18 4.5L19.65 8.85L24 10.5L19.65 12.15L18 16.5L16.35 12.15L12 10.5L16.35 8.85L18 4.5Z"
            className="fill-[#312E81] dark:fill-white"
          />
        </svg>
      </div>
      {showText && (
        <span
          className={`font-display font-bold tracking-tight text-[#17162B] dark:text-white whitespace-nowrap ${
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg'
          }`}
        >
          StudyMate <span className="text-[#5B4DF0] dark:text-[#9D8FFF]">AI</span>
        </span>
      )}
    </div>
  );
};

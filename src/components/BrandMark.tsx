import React from "react";

interface BrandMarkProps {
  className?: string;
  size?: number;
}

/**
 * Custom abstract G/R architectural monogram with a precision razor-slash line.
 */
export function BrandMark({ className = "", size = 40 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer octagonal architectural frame */}
      <path
        d="M14 3.5H34L44.5 14V34L34 44.5H14L3.5 34V14L14 3.5Z"
        stroke="#C9A45C"
        strokeWidth="1.25"
        strokeOpacity="0.72"
      />
      {/* Subtle inner emerald ring */}
      <circle
        cx="24"
        cy="24"
        r="16.5"
        stroke="#315A43"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      {/* Abstract G arc */}
      <path
        d="M27.5 14.5C24.2 12.7 19.6 13.1 16.7 15.9C13.6 18.8 13.4 24.4 16.3 27.9C18.9 31 23.8 31.8 27.6 29.4V23.8H22.2"
        stroke="#E8E1D5"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
      {/* Abstract R leg & precision diagonal blade cut */}
      <path
        d="M27.6 20.5H31.2C33.1 20.5 34.4 19.1 34.4 17.4C34.4 15.7 33.1 14.5 31.2 14.5H27.6"
        stroke="#C9A45C"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
      <path
        d="M27.6 23.8L34.8 33.5"
        stroke="#C9A45C"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
      {/* Micro precision notch */}
      <circle cx="34.5" cy="14" r="1.1" fill="#C9A45C" />
    </svg>
  );
}

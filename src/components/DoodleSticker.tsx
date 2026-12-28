import React from 'react';
import { StickerId } from '../types';

interface DoodleStickerProps {
  id: StickerId;
  size?: number;
  className?: string;
}

// Hand-drawn charcoal-ink Japanese stationery die-cut stickers
export const DoodleSticker: React.FC<DoodleStickerProps> = ({
  id,
  size = 34,
  className = '',
}) => {
  const renderArtwork = () => {
    switch (id) {
      case 'star':
        return (
          <g>
            <path
              d="M22 5.5 L26.2 15.2 L36.6 16.2 L28.6 23.1 L31 33.4 L22 27.9 L13 33.4 L15.4 23.1 L7.4 16.2 L17.8 15.2 Z"
              fill="#FFE46B"
              stroke="#1E1E1C"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <circle cx="19" cy="19.5" r="1.3" fill="#1E1E1C" />
            <circle cx="25" cy="19.5" r="1.3" fill="#1E1E1C" />
            <path
              d="M20.2 22.8 Q22 24.4 23.8 22.8"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'sprout':
        return (
          <g>
            <path
              d="M22 36 C22 28 22 24 22 18"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M22 21 C14 21 9 16 10 9.5 C16.5 9.5 22 14 22 21 Z"
              fill="#8CE0A7"
              stroke="#1E1E1C"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M22 23 C29 22 34.5 17 34 11 C28 11 22.5 15.5 22 23 Z"
              fill="#B2EDBF"
              stroke="#1E1E1C"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M14 36 Q22 34 30 36"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        );
      case 'cat':
        return (
          <g>
            <path
              d="M11 16 L12 8.5 L18 13.2 C20.5 12.6 23.5 12.6 26 13.2 L32 8.5 L33 16 C35.5 19.2 35.8 25.5 32.5 29.8 C29.5 33.4 14.5 33.4 11.5 29.8 C8.2 25.5 8.5 19.2 11 16 Z"
              fill="#FFF9EC"
              stroke="#1E1E1C"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <circle cx="17.5" cy="21.5" r="1.4" fill="#1E1E1C" />
            <circle cx="26.5" cy="21.5" r="1.4" fill="#1E1E1C" />
            <path
              d="M20.2 24.4 Q22 26 23.8 24.4"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M8.5 22.5 L13 23 M8.8 26 L13.2 25.2 M35.5 22.5 L31 23 M35.2 26 L30.8 25.2"
              stroke="#1E1E1C"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <ellipse cx="14.5" cy="24.5" rx="2" ry="1.2" fill="#F7A6B6" opacity="0.8" />
            <ellipse cx="29.5" cy="24.5" rx="2" ry="1.2" fill="#F7A6B6" opacity="0.8" />
          </g>
        );
      case 'coffee':
        return (
          <g>
            <path
              d="M16 11 C15 8.5 17.5 7.5 16.5 5.5 M22 11 C21 8.5 23.5 7.5 22.5 5.5 M28 11 C27 8.5 29.5 7.5 28.5 5.5"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M11 15 H30 V27 C30 31.5 26.5 34.5 20.5 34.5 C14.5 34.5 11 31.5 11 27 Z"
              fill="#E48F68"
              stroke="#1E1E1C"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M30 18.5 H33.2 C35.5 18.5 36.8 20.2 36.8 22.5 C36.8 24.8 35.5 26.5 33.2 26.5 H30"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <line x1="11.5" y1="20" x2="29.5" y2="20" stroke="#FFFDF7" strokeWidth="2.2" />
          </g>
        );
      case 'bolt':
        return (
          <g>
            <path
              d="M25.5 5.5 L11.5 23 H20.8 L17.5 38 L32.5 19.5 H23.2 Z"
              fill="#FFD54F"
              stroke="#1E1E1C"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
          </g>
        );
      case 'heart':
        return (
          <g>
            <path
              d="M22 35 C22 35 8.5 26.5 8.5 16.5 C8.5 11.8 12.2 8.5 16.2 8.5 C19 8.5 21 10.2 22 12.2 C23 10.2 25 8.5 27.8 8.5 C31.8 8.5 35.5 11.8 35.5 16.5 C35.5 26.5 22 35 22 35 Z"
              fill="#F26B63"
              stroke="#1E1E1C"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M14 14.5 C14.8 13 16.5 12.5 17.8 13"
              fill="none"
              stroke="#FFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        );
      case 'sun':
        return (
          <g>
            <circle
              cx="22"
              cy="22"
              r="9.2"
              fill="#FFD95E"
              stroke="#1E1E1C"
              strokeWidth="2.1"
            />
            <path
              d="M22 6 V9.2 M22 34.8 V38 M6 22 H9.2 M34.8 22 H38 M10.8 10.8 L13.1 13.1 M30.9 30.9 L33.2 33.2 M33.2 10.8 L30.9 13.1 M13.1 30.9 L10.8 33.2"
              stroke="#1E1E1C"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="19.2" cy="21.2" r="1.2" fill="#1E1E1C" />
            <circle cx="24.8" cy="21.2" r="1.2" fill="#1E1E1C" />
            <path
              d="M19.6 24.4 Q22 26.4 24.4 24.4"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        );
      case 'frog':
        return (
          <g>
            <circle cx="15" cy="14" r="4.8" fill="#8CD68D" stroke="#1E1E1C" strokeWidth="2" />
            <circle cx="29" cy="14" r="4.8" fill="#8CD68D" stroke="#1E1E1C" strokeWidth="2" />
            <ellipse
              cx="22"
              cy="24.5"
              rx="13"
              ry="9.5"
              fill="#8CD68D"
              stroke="#1E1E1C"
              strokeWidth="2.1"
            />
            <circle cx="15" cy="14" r="1.7" fill="#1E1E1C" />
            <circle cx="29" cy="14" r="1.7" fill="#1E1E1C" />
            <path
              d="M16.5 25 Q22 28.5 27.5 25"
              fill="none"
              stroke="#1E1E1C"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <ellipse cx="13.5" cy="24.2" rx="2.1" ry="1.3" fill="#F49CAE" />
            <ellipse cx="30.5" cy="24.2" rx="2.1" ry="1.3" fill="#F49CAE" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 44 44"
      width={size}
      height={size}
      className={`doodle-sticker-svg ${className}`}
      aria-hidden="true"
    >
      {/* White die-cut vinyl sticker backing halo */}
      <g
        stroke="#FFFDF9"
        strokeWidth="6.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="#FFFDF9"
      >
        {renderArtwork()}
      </g>
      {renderArtwork()}
    </svg>
  );
};

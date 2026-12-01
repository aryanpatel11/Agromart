import React from 'react';

const TONES = {
  error: 'bg-red-50 border-red-200 text-red-800',
  success: 'bg-field-50 border-field-300 text-field-800',
  info: 'bg-wheat-50 border-wheat-300 text-soil-700',
};

export default function Banner({ tone = 'info', children }) {
  if (!children) return null;
  return <div className={`rounded-lg border px-4 py-3 text-sm ${TONES[tone]}`}>{children}</div>;
}

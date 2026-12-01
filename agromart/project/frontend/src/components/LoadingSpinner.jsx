import React from 'react';

export default function LoadingSpinner({ label = 'Loading…', full = false }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-field-700 ${full ? 'min-h-[50vh]' : 'py-10'}`}>
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-field-300 border-t-field-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

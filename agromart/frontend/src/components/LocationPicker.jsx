import React from 'react';
import { STATE_NAMES, districtsForState } from '../data/indiaLocations';

/**
 * Controlled cascading location picker.
 * value: { state, district, taluka, villageCity }
 * onChange(nextValue)
 */
export default function LocationPicker({ value, onChange, required = false, compact = false }) {
  const { state = '', district = '', taluka = '', villageCity = '' } = value || {};
  const districts = districtsForState(state);

  function update(patch) {
    onChange({ state, district, taluka, villageCity, ...patch });
  }

  const labelCls = 'block text-sm font-medium text-field-800 mb-1';
  const inputCls =
    'w-full rounded-lg border border-field-200 bg-white px-3 py-2 text-sm text-ink focus:border-field-500 focus:ring-1 focus:ring-field-500 outline-none';

  return (
    <div className={compact ? 'grid grid-cols-2 gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
      <div>
        <label className={labelCls}>State {required && <span className="text-soil-500">*</span>}</label>
        <select
          className={inputCls}
          value={state}
          required={required}
          onChange={(e) => update({ state: e.target.value, district: '' })}
        >
          <option value="">Select state</option>
          {STATE_NAMES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>District {required && <span className="text-soil-500">*</span>}</label>
        <select
          className={inputCls}
          value={district}
          required={required}
          disabled={!state}
          onChange={(e) => update({ district: e.target.value })}
        >
          <option value="">{state ? 'Select district' : 'Select a state first'}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelCls}>Taluka / Tehsil {required && <span className="text-soil-500">*</span>}</label>
        <input
          className={inputCls}
          value={taluka}
          required={required}
          placeholder="e.g. Sanand"
          onChange={(e) => update({ taluka: e.target.value })}
        />
      </div>

      <div>
        <label className={labelCls}>Village / City {required && <span className="text-soil-500">*</span>}</label>
        <input
          className={inputCls}
          value={villageCity}
          required={required}
          placeholder="e.g. Kolat"
          onChange={(e) => update({ villageCity: e.target.value })}
        />
      </div>
    </div>
  );
}

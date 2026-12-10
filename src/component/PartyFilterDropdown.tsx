import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Filter } from 'lucide-react';

interface PartyFilterDropdownProps {
  value: string;
  options: string[];
  onChange: (party: string) => void;
}

export default function PartyFilterDropdown({
  value,
  options,
  onChange,
}: PartyFilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (party: string) => {
    onChange(party);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-56">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="กรองตามพรรคการเมือง"
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-sm transition-all ${
          open
            ? 'border-[#1D2B53] ring-2 ring-[#1D2B53]/15'
            : 'border-[#D1D5DB] hover:border-[#94A3B8]'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Filter className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
          <span className={`truncate ${value ? 'font-semibold text-[#17243A]' : 'text-[#374151]'}`}>
            {value || 'ทุกพรรคการเมือง'}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#1D2B53]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-40 mt-1.5 max-h-72 w-full min-w-[220px] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-lg"
        >
          <li role="option" aria-selected={value === ''}>
            <button
              type="button"
              onClick={() => handleSelect('')}
              className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition-colors ${
                value === ''
                  ? 'bg-[#1D2B53]/8 font-semibold text-[#1D2B53]'
                  : 'text-[#374151] hover:bg-[#F4F5F7]'
              }`}
            >
              <span>ทุกพรรคการเมือง ({options.length} พรรค)</span>
              {value === '' && <Check className="h-4 w-4 shrink-0 text-[#A51931]" />}
            </button>
          </li>

          <li className="my-1 border-t border-[#F1F5F9]" aria-hidden="true" />

          {options.map((party) => {
            const selected = value === party;
            return (
              <li key={party} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => handleSelect(party)}
                  className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition-colors ${
                    selected
                      ? 'bg-[#1D2B53]/8 font-semibold text-[#1D2B53]'
                      : 'text-[#374151] hover:bg-[#F4F5F7]'
                  }`}
                >
                  <span className="truncate">{party}</span>
                  {selected && <Check className="h-4 w-4 shrink-0 text-[#A51931]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

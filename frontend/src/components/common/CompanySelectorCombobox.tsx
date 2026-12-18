import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Building2, ChevronDown, Search, Check, X } from 'lucide-react';
import { Company } from '../../types';

interface CompanySelectorComboboxProps {
  selectedCompany: string;
  companies: Company[];
  onSelectCompany: (symbol: string, company?: Company) => void;
  selectedCompanies?: string[];
  onToggleCompany?: (symbol: string, company?: Company) => void;
  className?: string;
  showAllOption?: boolean;
}

const SECTOR_PILLS = ['ALL', 'Technology', 'Financial Services', 'Energy', 'Consumer Cyclical', 'Healthcare', 'Industrials'];

export const CompanySelectorCombobox: React.FC<CompanySelectorComboboxProps> = ({
  selectedCompany,
  companies,
  onSelectCompany,
  selectedCompanies,
  onToggleCompany,
  className = '',
  showAllOption = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // Focus input on open
      setTimeout(() => inputRef.current?.focus(), 50);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const activeMultiSet = useMemo(() => {
    if (selectedCompanies && selectedCompanies.length > 0) {
      return new Set(selectedCompanies.map((s) => s.toUpperCase()));
    }
    if (selectedCompany && selectedCompany !== 'ALL') {
      return new Set(selectedCompany.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean));
    }
    return new Set<string>();
  }, [selectedCompanies, selectedCompany]);

  // Selected company object (for single selection display)
  const currentCompany = useMemo(() => {
    if (activeMultiSet.size !== 1) return null;
    const only = Array.from(activeMultiSet)[0];
    return companies.find((c) => c.symbol.toUpperCase() === only);
  }, [activeMultiSet, companies]);

  // Fast filtered companies (capped to 30 for silky smooth rendering)
  const filteredList = useMemo(() => {
    const q = filterText.trim().toUpperCase();
    let result = companies;

    if (selectedSector !== 'ALL') {
      result = result.filter((c) => c.sector.toUpperCase().includes(selectedSector.toUpperCase()));
    }

    if (!q) {
      return result.slice(0, 30);
    }

    // Exact matches and prefix matches first
    const exact: Company[] = [];
    const prefix: Company[] = [];
    const substring: Company[] = [];

    for (const c of result) {
      const sym = c.symbol.toUpperCase();
      const name = c.name.toUpperCase();
      if (sym === q) {
        exact.push(c);
      } else if (sym.startsWith(q)) {
        prefix.push(c);
      } else if (sym.includes(q) || name.includes(q)) {
        substring.push(c);
      }
      if (exact.length + prefix.length + substring.length >= 40) break;
    }

    return [...exact, ...prefix, ...substring].slice(0, 30);
  }, [companies, filterText, selectedSector]);

  const handleSelect = (symbol: string, company?: Company) => {
    if (onToggleCompany) {
      onToggleCompany(symbol, company);
      if (symbol === 'ALL') {
        setIsOpen(false);
        setFilterText('');
      }
      return;
    }
    onSelectCompany(symbol, company);
    setIsOpen(false);
    setFilterText('');
  };

  return (
    <div className={`relative inline-block ${className}`} ref={popoverRef}>
      {/* Sleek Pill Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 bg-white/90 hover:bg-white backdrop-blur-md px-3.5 py-1.5 rounded-full border border-black/5 hover:border-orange-300 shadow-2xs transition-all cursor-pointer text-xs font-semibold text-gray-800 group max-w-[300px]"
        title="Select one or more companies from 2,644 Indian Listed Equities"
      >
        <Building2 className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
        <span className="truncate">
          {activeMultiSet.size === 0
            ? `All Indian Listed Equities (${companies.length ? companies.length.toLocaleString() : '2,644'})`
            : activeMultiSet.size === 1 && currentCompany
            ? `${currentCompany.symbol} · ${currentCompany.name}`
            : activeMultiSet.size === 1
            ? Array.from(activeMultiSet)[0]
            : `${Array.from(activeMultiSet).join(' + ')} (${activeMultiSet.size})`}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 group-hover:text-[#F26522] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Modern Popover Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 mt-2 w-80 sm:w-96 bg-white/98 backdrop-blur-2xl rounded-2xl shadow-2xl border border-black/10 overflow-hidden z-[100] text-left animate-in fade-in zoom-in-95 duration-150">
          {/* Search Header */}
          <div className="p-3 border-b border-black/5 bg-gray-50/60">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Search ticker or name (e.g. Zomato, Suzlon, Trent)..."
                className="w-full bg-white pl-8 pr-7 py-2 rounded-xl text-xs font-medium text-gray-900 placeholder-gray-400 border border-black/10 focus:border-[#F26522] focus:outline-none shadow-xs"
              />
              {filterText && (
                <button
                  type="button"
                  onClick={() => setFilterText('')}
                  className="absolute right-2.5 p-0.5 rounded-full hover:bg-black/5 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Sector Tags */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar pt-0.5 text-[10px]">
              {SECTOR_PILLS.map((sector) => (
                <button
                  key={sector}
                  type="button"
                  onClick={() => setSelectedSector(sector)}
                  className={`px-2 py-0.5 rounded-full font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedSector === sector
                      ? 'bg-[#F26522] text-white'
                      : 'bg-white hover:bg-black/5 text-gray-600 border border-black/5'
                  }`}
                >
                  {sector === 'ALL' ? 'All Sectors' : sector}
                </button>
              ))}
            </div>
          </div>

          {/* List of Companies */}
          <div className="max-h-72 overflow-y-auto divide-y divide-black/5 p-1">
            {showAllOption && (
              <button
                type="button"
                onClick={() => handleSelect('ALL')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer text-left ${
                  activeMultiSet.size === 0 ? 'bg-orange-50 text-[#F26522] font-bold' : 'hover:bg-gray-50 text-gray-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-black/5 text-gray-700">ALL</span>
                  <span>🏢 All Indian Listed Equities ({companies.length.toLocaleString()})</span>
                </div>
                {activeMultiSet.size === 0 && <Check className="w-3.5 h-3.5 text-[#F26522]" />}
              </button>
            )}

            {filteredList.map((comp) => {
              const isSelected = activeMultiSet.has(comp.symbol.toUpperCase());
              return (
                <button
                  key={comp.symbol}
                  type="button"
                  onClick={() => handleSelect(comp.symbol, comp)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer text-left group ${
                    isSelected ? 'bg-orange-50 text-[#F26522]' : 'hover:bg-gray-50/90 text-gray-800'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-black/5 group-hover:bg-orange-100 group-hover:text-[#F26522] text-gray-900 transition-colors shrink-0">
                        {comp.symbol}
                      </span>
                      <span className="font-semibold text-gray-900 truncate block">
                        {comp.name}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-400 font-medium truncate mt-0.5">
                      {comp.sector} · {comp.industry}
                    </div>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#F26522] shrink-0" />}
                </button>
              );
            })}

            {filteredList.length === 0 && (
              <div className="py-6 text-center text-xs text-gray-400 font-medium">
                No Indian equities matching "{filterText}"
              </div>
            )}
          </div>

          {/* Footer Metadata */}
          <div className="px-3 py-1.5 bg-gray-50 border-t border-black/5 flex items-center justify-between text-[10px] font-mono text-gray-400">
            <span>Showing top matches from 2,644 equities</span>
            <span>BSE · NSE Official</span>
          </div>
        </div>
      )}
    </div>
  );
};

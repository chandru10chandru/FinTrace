import React, { useState, useRef } from 'react';
import { Search, Calendar, Sparkles, ChevronRight } from 'lucide-react';
import { Company } from '../../types';
import { ALL_REPORTING_PERIODS } from '../../services/api';
import { CompanySelectorCombobox } from '../common/CompanySelectorCombobox';

interface SearchTerminal3DProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onRunSearch: (query: string) => void;
  isSearching: boolean;
  dockedCompanies: Company[];
  onAddCompany: (company: Company) => void;
  onRemoveCompany: (symbol: string) => void;
  onToggleCompany: (symbol: string, company?: Company) => void;
  companies: Company[];
  selectedCompany: string;
  selectedCompanies: string[];
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
}

export const SearchTerminal3D: React.FC<SearchTerminal3DProps> = ({
  searchQuery,
  setSearchQuery,
  onRunSearch,
  isSearching,
  dockedCompanies,
  onAddCompany,
  onRemoveCompany,
  onToggleCompany,
  companies,
  selectedCompany,
  selectedCompanies,
  selectedPeriod,
  setSelectedPeriod,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [autocompleteOpen, setAutocompleteOpen] = useState(false);

  // Mouse tilt tracking for 3D physics
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -6; // max 6 deg tilt
    const rotY = ((x - centerX) / centerX) * 8; // max 8 deg tilt

    setRotateX(rotX);
    setRotateY(rotY);
    setMousePos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setIsHovered(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAutocompleteOpen(false);
    onRunSearch(searchQuery);
  };

  // Filter autocomplete suggestions with prefix weighting
  const queryClean = searchQuery.trim().toLowerCase();
  const matchingCompanies = queryClean
    ? companies
        .filter(
          (c) =>
            c.symbol.toLowerCase().includes(queryClean) ||
            c.name.toLowerCase().includes(queryClean)
        )
        .sort((a, b) => {
          const aExact = a.symbol.toLowerCase() === queryClean;
          const bExact = b.symbol.toLowerCase() === queryClean;
          if (aExact && !bExact) return -1;
          if (!aExact && bExact) return 1;
          const aStarts = a.symbol.toLowerCase().startsWith(queryClean);
          const bStarts = b.symbol.toLowerCase().startsWith(queryClean);
          if (aStarts && !bStarts) return -1;
          if (!aStarts && bStarts) return 1;
          return 0;
        })
    : [];

  return (
    <div
      className="relative z-40 w-full max-w-3xl mx-auto py-1.5"
      style={{ perspective: '1200px' }}
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
    >
      {/* 3D Animated Card with Levitation and Gyro Tilt */}
      <div
        className={`relative transition-transform duration-200 ease-out ${!isHovered ? 'animate-levitate-3d' : ''}`}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) ${isHovered ? 'scale3d(1.02, 1.02, 1.02)' : 'scale3d(1, 1, 1)'}`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Radiant Flowing Gradient Border Halo */}
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#F26522] via-[#FFA057] to-[#3B82F6] opacity-75 blur-md animate-gradient-flow" />

        {/* Outer 3D Shell */}
        <div className="relative rounded-2xl bg-white/95 backdrop-blur-xl border border-white/80 p-3 shadow-[0_20px_50px_-10px_rgba(242,101,34,0.30)]">
          {/* Dynamic Specular Reflection Light Sheen */}
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle 350px at ${mousePos.x}% ${mousePos.y}%, rgba(255,255,255,0.65), transparent 70%)`,
              opacity: isHovered ? 1 : 0.25,
            }}
          />

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="relative z-10 flex items-center gap-2">
            <div className="flex items-center pl-2 shrink-0">
              <Search className="w-5 h-5 text-[#F26522] drop-shadow-xs" />
            </div>

            {/* Docked Scoped Company Pills (Supports 1 or Multiple Companies Side-by-Side) */}
            {dockedCompanies.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap shrink-0 max-w-[45%]">
                {dockedCompanies.map((comp) => (
                  <div
                    key={comp.symbol}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-100/90 text-[#F26522] border border-orange-300 font-mono text-xs font-bold shrink-0 shadow-2xs"
                  >
                    <span>🏢 {comp.symbol}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveCompany(comp.symbol);
                      }}
                      className="hover:text-black ml-0.5 cursor-pointer font-bold transition-colors"
                      title={`Remove ${comp.symbol}`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Search Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setAutocompleteOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !searchQuery && dockedCompanies.length > 0) {
                  onRemoveCompany(dockedCompanies[dockedCompanies.length - 1].symbol);
                }
              }}
              onFocus={() => setAutocompleteOpen(true)}
              onBlur={() => setTimeout(() => setAutocompleteOpen(false), 150)}
              placeholder={
                dockedCompanies.length > 1
                  ? `Compare ${dockedCompanies.map((c) => c.symbol).join(' vs ')} (e.g. losses, margins, revenue)...`
                  : dockedCompanies.length === 1
                  ? `Type a 2nd company or ask about ${dockedCompanies[0].name}...`
                  : 'Search companies, compare peers (e.g. swiggy and zomato), or ask questions...'
              }
              className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-gray-950 placeholder-gray-400 focus:outline-none font-medium"
            />

            {/* 3D Action Button */}
            <button
              type="submit"
              disabled={isSearching}
              className="px-6 py-2.5 bg-gradient-to-r from-[#F26522] to-[#ff7a3d] hover:from-[#e05a1a] hover:to-[#f26522] text-white text-xs font-bold rounded-xl transition-all shadow-[0_4px_16px_rgba(242,101,34,0.35)] shrink-0 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5 tracking-wide"
            >
              {isSearching ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : dockedCompanies.length > 0 ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{searchQuery.trim() ? 'Generate Report' : dockedCompanies.length > 1 ? 'Compare Report' : 'Company Details'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              ) : !searchQuery.trim() && selectedCompany !== 'ALL' ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Company Details</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Search</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Autocomplete Equities Dropdown (only when matching stocks exist) */}
          {autocompleteOpen && searchQuery.trim().length >= 1 && matchingCompanies.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-3 bg-white/98 backdrop-blur-2xl rounded-2xl shadow-2xl border border-black/10 overflow-hidden z-[60] max-h-72 overflow-y-auto divide-y divide-black/5 text-left">
              <div className="px-4 py-2 bg-gray-50/90 text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                <span>MATCHING EQUITIES (BSE · NSE)</span>
                <span>CLICK TO ADD COMPANY</span>
              </div>
              {matchingCompanies.slice(0, 6).map((comp) => {
                const alreadyAdded = dockedCompanies.some((d) => d.symbol === comp.symbol);
                return (
                  <div
                    key={comp.symbol}
                    onMouseDown={() => {
                      onAddCompany(comp);
                      setSearchQuery('');
                      setAutocompleteOpen(false);
                    }}
                    className="p-3.5 hover:bg-orange-50/80 transition-colors flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-orange-100 text-[#F26522] group-hover:bg-[#F26522] group-hover:text-white transition-colors">
                        {comp.symbol}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-gray-950 group-hover:text-[#F26522] transition-colors">
                          {comp.name}
                        </div>
                        <div className="text-[10px] text-gray-400 font-medium">
                          {comp.sector} &middot; {comp.industry}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 group-hover:border-emerald-300">
                      {alreadyAdded ? 'Selected ✓' : '+ Add Company'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Scope Filter Pills Below Search Terminal */}
      <div className="relative z-50 flex flex-wrap items-center justify-center gap-2 pt-3 text-xs">
        <CompanySelectorCombobox
          selectedCompany={selectedCompany}
          selectedCompanies={selectedCompanies}
          companies={companies}
          onSelectCompany={(val, comp) => onToggleCompany(val, comp)}
          onToggleCompany={onToggleCompany}
        />

        <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-black/5 shadow-2xs hover:border-emerald-300 transition-colors">
          <Calendar className="w-3.5 h-3.5 text-[#10B981]" />
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="bg-transparent focus:outline-none text-xs font-semibold text-gray-800 cursor-pointer"
          >
            {ALL_REPORTING_PERIODS.map((p) => (
              <option key={p} value={p}>
                {p === 'ALL' ? 'All Reporting Periods' : p}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ASSESSMENT_TRACKS } from '../data/tracks';
import { ALL_CATEGORIES, getQuestionCountForTrack } from '../data/questions';
import { AssessmentTrack, CategoryName, DomainGroup } from '../types/assessment';

interface TracksPageProps {
  onSelectTrack: (track: AssessmentTrack) => void;
}

const DOMAIN_FILTERS: ('All' | DomainGroup)[] = [
  'All',
  'Frontend',
  'Backend',
  'DSA',
  'Systems & Cloud',
  'AI & Security',
];

export function TracksPage({ onSelectTrack }: TracksPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<'All' | DomainGroup>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CategoryName>('All');

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ASSESSMENT_TRACKS.filter((track) => {
      const matchesDomain = domainFilter === 'All' || track.domainGroup === domainFilter;
      const matchesCat =
        selectedCategory === 'All' || track.categories.includes(selectedCategory);
      const matchesQuery =
        !q ||
        track.name.toLowerCase().includes(q) ||
        track.subtitle.toLowerCase().includes(q) ||
        track.skillsTested.some((s) => s.toLowerCase().includes(q)) ||
        track.categories.some((c) => c.toLowerCase().includes(q));
      return matchesDomain && matchesCat && matchesQuery;
    });
  }, [searchQuery, domainFilter, selectedCategory]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8 dark:border-white/10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Assessment Tracks & Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#A3AEC2]">
          Select a technical track to configure difficulty level, inspect skills tested, and launch
          a timed evaluation.
        </p>

        {/* Filter Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-[#111827]">
            {DOMAIN_FILTERS.map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setDomainFilter(domain)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  domainFilter === domain
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#182134] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-[#A3AEC2] dark:hover:text-white'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracks or skills..."
                aria-label="Search assessment tracks or skills"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#7C3AED] focus:outline-none focus:ring-1 focus:ring-[#7C3AED] dark:border-white/10 dark:bg-[#111827] dark:text-white sm:w-64"
              />
            </div>

            <div className="relative flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'All' | CategoryName)}
                aria-label="Filter by technology category"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#7C3AED] focus:outline-none dark:border-white/10 dark:bg-[#111827] dark:text-white"
              >
                <option value="All">All 15 Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Tracks Grid */}
      {filteredTracks.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-white/10 dark:bg-[#111827]">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No matching assessment tracks found
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#A3AEC2]">
            Adjust your domain, category, or search filter to explore all 15 tracks.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setDomainFilter('All');
              setSelectedCategory('All');
            }}
            className="mt-4 rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTracks.map((track) => {
            const questionCount = getQuestionCountForTrack(track.categories);
            return (
              <article
                key={track.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#7C3AED]/60 dark:border-white/10 dark:bg-[#111827] dark:hover:border-[#7C3AED]"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                    {track.domainGroup} · {track.defaultDifficulty} ·{' '}
                    <span className="tabular-nums">{questionCount} Questions</span>
                  </p>
                  <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {track.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3AEC2]">
                    {track.subtitle}
                  </p>

                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
                    <p className="text-xs font-medium text-slate-500 dark:text-[#A3AEC2]">
                      Skills Tested
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {track.skillsTested.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-white/10">
                  <div className="text-xs tabular-nums text-slate-500 dark:text-[#A3AEC2]">
                    <span>{track.estimatedDurationMins} min</span>
                    <span aria-hidden="true"> · </span>
                    <span>{track.successRate}% pass rate</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track)}
                    className="rounded-lg bg-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] whitespace-nowrap shrink-0"
                  >
                    Select Track
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

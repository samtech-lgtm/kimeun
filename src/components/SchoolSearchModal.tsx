import {Search, X, School, MapPin, Check} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {SchoolInfo, SchoolsApiResponse} from '../types/meal.ts';

interface SchoolSearchModalProps {
  isOpen: boolean;
  currentSchool: SchoolInfo;
  onClose: () => void;
  onSelectSchool: (school: SchoolInfo) => void;
}

const PRESET_SCHOOLS: SchoolInfo[] = [
  {
    officeCode: 'S10',
    officeName: '경상남도교육청',
    schoolCode: '9010071',
    schoolName: '창원중앙고등학교',
    schoolKind: '고등학교',
    regionName: '경상남도',
    address: '경상남도 창원시 성산구 용지로 275',
  },
  {
    officeCode: 'B10',
    officeName: '서울특별시교육청',
    schoolCode: '7010537',
    schoolName: '세명컴퓨터고등학교',
    schoolKind: '고등학교',
    regionName: '서울특별시',
    address: '서울특별시 은평구 통일로92가길 33',
  },
  {
    officeCode: 'B10',
    officeName: '서울특별시교육청',
    schoolCode: '7010084',
    schoolName: '서울고등학교',
    schoolKind: '고등학교',
    regionName: '서울특별시',
    address: '서울특별시 서초구 효령로 197',
  },
  {
    officeCode: 'J10',
    officeName: '경기도교육청',
    schoolCode: '7530059',
    schoolName: '수원고등학교',
    schoolKind: '고등학교',
    regionName: '경기도',
    address: '경기도 수원시 팔달구 화서문로 79',
  },
];

export function SchoolSearchModal({
  isOpen,
  currentSchool,
  onClose,
  onSelectSchool,
}: SchoolSearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SchoolInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSearch(event?: React.FormEvent) {
    event?.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setErrorMessage('학교 이름을 두 글자 이상 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setHasSearched(true);

    try {
      const response = await fetch(`/api/schools?q=${encodeURIComponent(trimmed)}`);
      const data = (await response.json()) as SchoolsApiResponse;
      if (!response.ok) {
        throw new Error(data.message || '학교 검색에 실패했습니다.');
      }
      setResults(data.schools);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '학교 검색 중 오류가 발생했습니다.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }

  const displayList = hasSearched ? results : PRESET_SCHOOLS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D231C]/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="school-search-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#C6E6DA] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5F4EE] px-6 py-5">
          <div>
            <h2 id="school-search-title" className="text-lg font-bold text-[#112A22]">
              우리 학교 찾기
            </h2>
            <p className="mt-0.5 text-sm text-[#4B6B61]">
              나이스(NEIS)에 등록된 전국 초·중·고 학교를 검색해 급식을 불러옵니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="학교 검색 창 닫기"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#4B6B61] transition-colors hover:bg-[#EDF9F4] hover:text-[#112A22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5B7B70]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="학교 이름 입력 (예: 창원중앙고, 서울초)"
                className="min-h-[44px] w-full rounded-xl border border-[#C7E6DA] bg-[#F7FCFA] py-2.5 pr-4 pl-10 text-sm text-[#112A22] placeholder-[#6E8E83] transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2"
            >
              {isLoading ? '검색 중' : '검색'}
            </button>
          </form>

          {errorMessage && (
            <p className="mt-3 text-sm font-medium text-[#B45309]" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#527368]">
              <span>{hasSearched ? `검색 결과 ${results.length}건` : '추천 학교 바로 선택'}</span>
              {hasSearched && (
                <button
                  type="button"
                  onClick={() => {
                    setHasSearched(false);
                    setQuery('');
                    setResults([]);
                    setErrorMessage(null);
                  }}
                  className="text-[#0D9488] hover:underline"
                >
                  추천 학교 보기
                </button>
              )}
            </div>

            <div className="max-h-72 divide-y divide-[#EAF5F0] overflow-y-auto rounded-2xl border border-[#DCEFE7]">
              {isLoading ? (
                <div className="px-4 py-10 text-center text-sm text-[#527368]">
                  학교 정보를 불러오고 있습니다...
                </div>
              ) : displayList.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-[#527368]">
                  일치하는 학교가 없습니다. 학교 이름을 조금 더 짧게 입력해 보세요.
                </div>
              ) : (
                displayList.map((school) => {
                  const isSelected =
                    school.officeCode === currentSchool.officeCode &&
                    school.schoolCode === currentSchool.schoolCode;
                  return (
                    <button
                      key={`${school.officeCode}-${school.schoolCode}`}
                      type="button"
                      onClick={() => {
                        onSelectSchool(school);
                        onClose();
                      }}
                      className={`flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F2FBF7] focus-visible:bg-[#F2FBF7] focus-visible:outline-none ${
                        isSelected ? 'bg-[#EAF8F2]' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <School className="h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
                          <span className="truncate text-sm font-semibold text-[#112A22]">
                            {school.schoolName}
                          </span>
                          {school.schoolKind && (
                            <span className="shrink-0 text-xs text-[#55776C]">
                              · {school.schoolKind}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#55776C]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {school.officeName}
                            {school.address ? ` · ${school.address}` : ''}
                          </span>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#0F766E]">
                          <Check className="h-4 w-4" />
                          선택됨
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

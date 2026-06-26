'use client';

import type { Subject } from '@/types/subject';
import { Loader2, Search, X } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import { Input } from '../ui/input';
import { cn } from '@/lib/utils';

type SubjectSearchSelectProps = {
  value: string[];
  onChange: (subjectId: string[]) => void;
  query: string;
  onQueryChange: (query: string) => void;
  subjects: Subject[];
  isSearching: boolean;
  placeholder?: string;
  invalid?: boolean;
  selectedSubjects: Subject[];
  onSelectedSubjectsChange: Dispatch<SetStateAction<Subject[]>>;
};

export function SubjectSearchSelect({
  value,
  onChange,
  query,
  onQueryChange,
  subjects,
  isSearching,
  placeholder = 'Search subject',
  invalid,
  selectedSubjects,
  onSelectedSubjectsChange,
}: SubjectSearchSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Close on outside click.
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [subjects]);

  // Scroll highlighted item into view.
  useEffect(() => {
    if (!isOpen) return;
    const list = listRef.current;
    const item = list?.children[highlightedIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, isOpen]);

  function selectSubject(subject: Subject) {
    if (value.includes(subject.id)) return;

    onSelectedSubjectsChange((prev) => [...prev, subject]);
    onChange([...value, subject.id]);
    onQueryChange('');
    setIsOpen(false);
    inputRef.current?.focus();
  }

  function clearSelection(subject: Subject) {
    onSelectedSubjectsChange((prev) => prev.filter((s) => s.id !== subject.id));
    onChange(value.filter((v) => v !== subject.id));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.min(i + 1, subjects.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const subject = subjects[highlightedIndex];
      if (subject) selectSubject(subject);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={query}
          placeholder={placeholder}
          aria-invalid={invalid}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          name="subject-search-no-autofill"
          data-1p-ignore
          className="pl-9"
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onQueryChange(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-md border bg-popover shadow-md">
          {isSearching ? (
            <div className="px-3 py-4 text-center text-sm text-muted-foreground">
              Searching…
            </div>
          ) : subjects.length === 0 ? (
            <div className="px-3 py-4 text-center text-sm text-muted-foreground">
              {!query ? 'Start typing to search' : 'No subjects found'}
            </div>
          ) : (
            <ul ref={listRef} className="max-h-64 overflow-y-auto py-1">
              {subjects.map((subject, index) => (
                <li key={subject.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => selectSubject(subject)}
                    className={cn(
                      'flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left',
                      index === highlightedIndex && 'bg-accent',
                    )}
                  >
                    <span className="font-medium leading-tight">
                      {subject.subjectName}
                    </span>
                    <span className="text-xs text-muted-foreground leading-tight">
                      {subject.subjectCode}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {selectedSubjects.length > 0 && (
        <ul className="flex flex-wrap gap-2 mt-3">
          {selectedSubjects.map((subject) => (
            <li key={subject.id}>
              <div className="flex w-full items-center gap-2 rounded-md border bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-accent/40">
                <span className="flex flex-col">
                  <span className="font-medium leading-tight">
                    {subject.subjectName}
                  </span>
                  <span className="text-xs text-muted-foreground leading-tight">
                    {subject.subjectCode}
                  </span>
                </span>
                <X
                  className="size-4 shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearSelection(subject);
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

'use client';

import * as React from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Staff = {
  id: string;
  staffId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  status: string;
};

type StaffSearchSelectProps = {
  value: string | null; // staffId
  onChange: (staffId: string | null) => void;
  query: string;
  onQueryChange: (query: string) => void;
  staffs: Staff[];
  isSearching: boolean;
  placeholder?: string;
  invalid?: boolean;
  // Needed so a previously-selected staff can still render its name
  // even after the live search results array has moved on.
  selectedStaff: Staff | null;
  onSelectedStaffChange: (staff: Staff | null) => void;
};

export function StaffSearchSelect({
  value,
  onChange,
  query,
  onQueryChange,
  staffs,
  isSearching,
  placeholder = 'Search staff',
  invalid,
  selectedStaff,
  onSelectedStaffChange,
}: StaffSearchSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [highlightedIndex, setHighlightedIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  // Close on outside click.
  React.useEffect(() => {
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

  React.useEffect(() => {
    setHighlightedIndex(0);
  }, [staffs]);

  // Scroll highlighted item into view.
  React.useEffect(() => {
    if (!isOpen) return;
    const list = listRef.current;
    const item = list?.children[highlightedIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, isOpen]);

  const showingSelection = !!selectedStaff && !isOpen;

  function selectStaff(staff: Staff) {
    onSelectedStaffChange(staff);
    onChange(staff.staffId);
    onQueryChange(`${staff.firstName} ${staff.lastName}`);
    setIsOpen(false);
    inputRef.current?.blur();
  }

  function clearSelection() {
    onSelectedStaffChange(null);
    onChange(null);
    onQueryChange('');
    setIsOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function reopenToSearch() {
    // Clicking the "selected" state reopens search, keeping the field
    // value as-is until the user actually picks someone new.
    setIsOpen(true);
    onQueryChange('');
    requestAnimationFrame(() => inputRef.current?.focus());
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
      setHighlightedIndex((i) => Math.min(i + 1, staffs.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const staff = staffs[highlightedIndex];
      if (staff) selectStaff(staff);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  }

  return (
    <div ref={containerRef} className="relative">
      {showingSelection ? (
        <button
          type="button"
          onClick={reopenToSearch}
          className={cn(
            'flex w-full items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-left text-sm shadow-xs transition-colors hover:bg-accent/40',
            invalid && 'border-destructive',
          )}
        >
          <span className="flex flex-col">
            <span className="font-medium leading-tight">
              {selectedStaff!.firstName} {selectedStaff!.lastName}
            </span>
            <span className="text-xs text-muted-foreground leading-tight">
              {selectedStaff!.email}
            </span>
          </span>
          <X
            className="size-4 shrink-0 text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              clearSelection();
            }}
          />
        </button>
      ) : (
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
            name="staff-search-no-autofill"
            data-1p-ignore
            data-lpignore="true"
            className="pl-9"
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setIsOpen(true);
              if (value) {
                onChange(null);
                onSelectedStaffChange(null);
              }
            }}
            onKeyDown={handleKeyDown}
          />
          {isSearching && (
            <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>
      )}

      {isOpen && !showingSelection && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-md border bg-popover shadow-md">
          {isSearching ? (
            <div className="px-3 py-4 text-center text-sm text-muted-foreground">
              Searching…
            </div>
          ) : staffs.length === 0 ? (
            <div className="px-3 py-4 text-center text-sm text-muted-foreground">
              {!query ? 'Start typing to search' : 'No staff found'}
            </div>
          ) : (
            <ul ref={listRef} className="max-h-64 overflow-y-auto py-1">
              {staffs.map((staff, index) => (
                <li key={staff.staffId}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => selectStaff(staff)}
                    className={cn(
                      'flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left',
                      index === highlightedIndex && 'bg-accent',
                    )}
                  >
                    <span className="font-medium leading-tight">
                      {staff.firstName} {staff.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground leading-tight">
                      {staff.email}
                    </span>
                    <span className="flex gap-2 text-xs text-muted-foreground leading-tight">
                      <span>{staff.phone}</span>
                      <span>·</span>
                      <span>{staff.role}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

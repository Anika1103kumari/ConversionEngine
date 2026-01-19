/**
 * Select Dropdown Component
 * Uses React Portal to escape parent layout constraints
 * Root cause fix: Renders dropdown outside DOM hierarchy to avoid overflow traps
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';

interface SelectDropdownProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const MAX_HEIGHT = 300; // Fixed max height in pixels
const ITEM_HEIGHT = 40; // Fixed item height in pixels
const SEARCH_SECTION_HEIGHT = 60; // Fixed search section height

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  placeholder = 'Select...',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
    width: number;
    openAbove: boolean;
  } | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Filter options
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) {
      return options;
    }
    const term = searchTerm.toLowerCase().trim();
    return options.filter((option) => option.toLowerCase().includes(term));
  }, [options, searchTerm]);

  // Find selected index
  const selectedIndex = useMemo(() => {
    return filteredOptions.findIndex((opt) => opt === value);
  }, [filteredOptions, value]);

  // Calculate if scrollbar is needed
  const needsScrollbar = useMemo(() => {
    const totalContentHeight = filteredOptions.length * ITEM_HEIGHT + SEARCH_SECTION_HEIGHT;
    return totalContentHeight > MAX_HEIGHT;
  }, [filteredOptions.length]);

  // Calculate menu position relative to viewport (for Portal rendering)
  const calculateMenuPosition = useCallback(() => {
    if (!dropdownRef.current || !isOpen) {
      setMenuPosition(null);
      return;
    }

    const triggerRect = dropdownRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const minSpace = 20;
    
    const spaceBelow = viewportHeight - triggerRect.bottom - minSpace;
    const spaceAbove = triggerRect.top - minSpace;
    const openAbove = spaceBelow < MAX_HEIGHT && spaceAbove > spaceBelow;

    setMenuPosition({
      top: openAbove ? triggerRect.top - (needsScrollbar ? MAX_HEIGHT : triggerRect.height) - 4 : triggerRect.bottom + 4,
      left: triggerRect.left,
      width: triggerRect.width,
      openAbove,
    });
  }, [isOpen, needsScrollbar]);

  // Update position when dropdown opens or options change
  useEffect(() => {
    if (isOpen) {
      calculateMenuPosition();
      
      // Recalculate on scroll/resize
      const handleUpdate = () => calculateMenuPosition();
      window.addEventListener('scroll', handleUpdate, true);
      window.addEventListener('resize', handleUpdate);
      
      return () => {
        window.removeEventListener('scroll', handleUpdate, true);
        window.removeEventListener('resize', handleUpdate);
      };
    } else {
      setMenuPosition(null);
    }
  }, [isOpen, filteredOptions.length, calculateMenuPosition]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(-1);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen || disabled) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex((prev) => {
            const next = prev < filteredOptions.length - 1 ? prev + 1 : 0;
            scrollToIndex(next);
            return next;
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex((prev) => {
            const next = prev > 0 ? prev - 1 : filteredOptions.length - 1;
            scrollToIndex(next);
            return next;
          });
          break;
        case 'Enter':
          e.preventDefault();
          if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
            handleSelect(filteredOptions[highlightedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          setSearchTerm('');
          setHighlightedIndex(-1);
          break;
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, disabled, filteredOptions, highlightedIndex]);

  // Scroll to index
  const scrollToIndex = useCallback((index: number) => {
    if (listRef.current && needsScrollbar) {
      const optionElement = listRef.current.children[index] as HTMLElement;
      if (optionElement) {
        optionElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [needsScrollbar]);

  // Handle selection
  const handleSelect = useCallback(
    (option: string) => {
      onChange(option);
      setIsOpen(false);
      setSearchTerm('');
      setHighlightedIndex(-1);
    },
    [onChange]
  );

  // Toggle dropdown
  const handleToggle = useCallback(() => {
    if (disabled) return;
    setIsOpen((prev) => {
      if (!prev) {
        setTimeout(() => {
          inputRef.current?.focus();
          if (selectedIndex >= 0) {
            setHighlightedIndex(selectedIndex);
          } else {
            setHighlightedIndex(0);
          }
        }, 0);
      }
      return !prev;
    });
  }, [disabled, selectedIndex]);

  // Handle search
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
      setHighlightedIndex(0);
    },
    []
  );

  const selectedOption = options.find((opt) => opt === value) || placeholder;

  // Render dropdown menu using Portal to escape parent constraints
  const renderMenu = () => {
    if (!isOpen || !menuPosition) return null;

    const menuStyle: React.CSSProperties = {
      position: 'fixed',
      top: `${menuPosition.top}px`,
      left: `${menuPosition.left}px`,
      width: `${menuPosition.width}px`,
      zIndex: 10000, // High z-index to appear above everything
    };

    return createPortal(
      <div
        ref={menuRef}
        className={`select-dropdown-menu ${needsScrollbar ? 'scrollable' : ''}`}
        style={menuStyle}
      >
        <div className="select-dropdown-search">
          <input
            ref={inputRef}
            type="text"
            className="select-dropdown-search-input"
            placeholder="Search coins..."
            value={searchTerm}
            onChange={handleSearchChange}
            onClick={(e) => e.stopPropagation()}
            aria-label="Search coins"
          />
        </div>
        <ul
          ref={listRef}
          className="select-dropdown-list"
          role="listbox"
          aria-label={label}
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => {
              const isSelected = option === value;
              const isHighlighted = index === highlightedIndex;

              return (
                <li
                  key={option}
                  className={`select-dropdown-option ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <span className="select-dropdown-option-text">{option}</span>
                  {isSelected && <span className="select-dropdown-check">✓</span>}
                </li>
              );
            })
          ) : (
            <li className="select-dropdown-option no-results">No coins found</li>
          )}
        </ul>
      </div>,
      document.body
    );
  };

  return (
    <>
      <div className="select-dropdown-wrapper">
        <label htmlFor={id} className="select-dropdown-label">
          {label}
        </label>
        <div
          ref={dropdownRef}
          className={`select-dropdown ${isOpen ? 'open' : ''} ${disabled ? 'disabled' : ''}`}
        >
          <button
            type="button"
            className="select-dropdown-trigger"
            onClick={handleToggle}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-label={`${label}: ${selectedOption}`}
          >
            <span className="select-dropdown-value">{selectedOption}</span>
            <span className="select-dropdown-arrow">▼</span>
          </button>
        </div>
      </div>
      {renderMenu()}
    </>
  );
};

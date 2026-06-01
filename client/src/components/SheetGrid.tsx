import { useState, useRef, useEffect, useCallback } from 'react';
import type { CellDefinition } from '../lib/templateSchema';
import { formatINR, formatPercentage, formatDate } from '../lib/formulas';

interface RemoteCursor {
  odocketId: string;
  sheetId: string;
  cellId: string;
  userName: string;
  color: string;
}

interface SheetGridProps {
  cells: CellDefinition[];
  columnWidths: number[];
  sheetData: Record<string, any>;
  onCellChange: (cellId: string, value: any) => void;
  onCellSelect?: (cellId: string | null) => void;
  remoteCursors?: RemoteCursor[];
  isAdmin: boolean;
  readOnly?: boolean;
}

const MIN_COLS = 12;
const MIN_ROWS = 40;
const DEFAULT_ROW_HEIGHT = 36;
const MIN_COL_WIDTH = 30;
const MIN_ROW_HEIGHT = 18;

export default function SheetGrid({
  cells,
  columnWidths: initialColumnWidths,
  sheetData,
  onCellChange,
  onCellSelect,
  remoteCursors = [],
  isAdmin,
  readOnly = false,
}: SheetGridProps) {
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [selectedPos, setSelectedPos] = useState<{ row: number; col: number } | null>(null);
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement | HTMLSelectElement>(null);

  // Refs mirror mutable values so callbacks never have stale closures
  const sheetDataRef = useRef(sheetData);
  useEffect(() => { sheetDataRef.current = sheetData; }, [sheetData]);

  const editingCellRef = useRef<string | null>(null);
  const editValueRef = useRef<string>('');
  // The value the input was initialised with — used to detect no-op commits
  const editInitialValueRef = useRef<string>('');

  // Prevent onBlur from double-committing after a keyboard-triggered commit
  const keyboardCommittedRef = useRef(false);

  // ── Resizable dimensions ────────────────────────────────────────────────────
  const [colWidths, setColWidths] = useState<number[]>(initialColumnWidths);
  const [rowHeights, setRowHeights] = useState<Record<number, number>>({});

  // Reset when sheet switches (initialColumnWidths identity changes)
  useEffect(() => {
    setColWidths(initialColumnWidths);
    setRowHeights({});
  }, [initialColumnWidths]);

  // Drag state stored in refs so event listeners don't need re-registration
  const colDrag = useRef<{ col: number; startX: number; startW: number } | null>(null);
  const rowDrag = useRef<{ row: number; startY: number; startH: number } | null>(null);

  const startColResize = useCallback((col: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    colDrag.current = { col, startX: e.clientX, startW: colWidths[col] ?? 120 };
  }, [colWidths]);

  const startRowResize = useCallback((row: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    rowDrag.current = { row, startY: e.clientY, startH: rowHeights[row] ?? DEFAULT_ROW_HEIGHT };
  }, [rowHeights]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (colDrag.current) {
        const { col, startX, startW } = colDrag.current;
        const newW = Math.max(MIN_COL_WIDTH, startW + e.clientX - startX);
        setColWidths(prev => {
          const next = [...prev];
          next[col] = newW;
          return next;
        });
      }
      if (rowDrag.current) {
        const { row, startY, startH } = rowDrag.current;
        const newH = Math.max(MIN_ROW_HEIGHT, startH + e.clientY - startY);
        setRowHeights(prev => ({ ...prev, [row]: newH }));
      }
    };
    const onUp = () => {
      colDrag.current = null;
      rowDrag.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  }, []);

  // ── Grid dimensions ─────────────────────────────────────────────────────────
  const dataMaxRow = cells.length > 0 ? Math.max(...cells.map(c => c.row)) : 0;
  const dataMaxCol = cells.length > 0 ? Math.max(...cells.map(c => c.col)) : 0;
  const totalRows = Math.max(dataMaxRow + 1, MIN_ROWS);
  const totalCols = Math.max(dataMaxCol + 1, MIN_COLS);

  const getColLetter = (index: number): string => {
    let result = '';
    let n = index;
    while (n >= 0) {
      result = String.fromCharCode(65 + (n % 26)) + result;
      n = Math.floor(n / 26) - 1;
    }
    return result;
  };

  const cellMap = new Map<string, CellDefinition>();
  cells.forEach(cell => cellMap.set(`${cell.row}-${cell.col}`, cell));
  const getCellAt = (row: number, col: number) => cellMap.get(`${row}-${col}`);

  // ── Section border edge map ─────────────────────────────────────────────────
  interface GroupBounds { startRow: number; endRow: number; startCol: number; endCol: number; }

  const groupBounds: GroupBounds[] = (() => {
    const sectionHeaders = cells.filter(c => 
      (c.sectionHeader || c.type === 'sectionHeader') && !c.subSectionHeader && !c.totalRow
    );

    if (sectionHeaders.length === 0) return [];

    // Group headers that are on the same row and near each other horizontally
    interface HeaderGroup {
      row: number;
      minCol: number;
      maxCol: number;
    }

    const headersByRow = new Map<number, CellDefinition[]>();
    sectionHeaders.forEach(h => {
      if (!headersByRow.has(h.row)) headersByRow.set(h.row, []);
      headersByRow.get(h.row)!.push(h);
    });

    const headerGroups: HeaderGroup[] = [];
    headersByRow.forEach((headers, row) => {
      // Sort by column
      headers.sort((a, b) => a.col - b.col);
      
      // Group headers that are within 2 columns of each other
      let currentGroup: CellDefinition[] = [headers[0]!];
      for (let i = 1; i < headers.length; i++) {
        const prev = headers[i - 1]!;
        const curr = headers[i]!;
        if (curr.col - prev.col <= 2) {
          currentGroup.push(curr);
        } else {
          // Start new group
          const minCol = Math.min(...currentGroup.map(h => h.col));
          const maxCol = Math.max(...currentGroup.map(h => h.col));
          headerGroups.push({ row, minCol, maxCol });
          currentGroup = [curr];
        }
      }
      // Don't forget the last group
      if (currentGroup.length > 0) {
        const minCol = Math.min(...currentGroup.map(h => h.col));
        const maxCol = Math.max(...currentGroup.map(h => h.col));
        headerGroups.push({ row, minCol, maxCol });
      }
    });

    // Now for each header group, find the extent of its section (until next header or end of data in that column range)
    const bounds: GroupBounds[] = [];
    const allRows = [...new Set(cells.map(c => c.row))].sort((a, b) => a - b);

    headerGroups.forEach(group => {
      const { row: startRow, minCol, maxCol } = group;

      // Find cells in this column range
      const cellsInRange = cells.filter(c => c.col >= minCol && c.col <= maxCol);
      const rowsInRange = [...new Set(cellsInRange.map(c => c.row))].sort((a, b) => a - b);

      // Find the next section header in this column range
      const nextHeaderInRange = headerGroups.find(g => 
        g.row > startRow && 
        g.minCol <= maxCol && 
        g.maxCol >= minCol
      );

      const endRow = nextHeaderInRange
        ? rowsInRange.filter(r => r >= startRow && r < nextHeaderInRange.row).pop() ?? startRow
        : rowsInRange.filter(r => r >= startRow).pop() ?? startRow;

      bounds.push({ startRow, endRow, startCol: minCol, endCol: maxCol });
    });

    return bounds;
  })();

  interface EdgeFlags { top: boolean; bottom: boolean; left: boolean; right: boolean; }
  const edgeMap = new Map<string, EdgeFlags>();

  groupBounds.forEach(({ startRow, endRow, startCol, endCol }) => {
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const key = `${row}-${col}`;
        const existing = edgeMap.get(key) ?? { top: false, bottom: false, left: false, right: false };
        edgeMap.set(key, {
          top: existing.top || row === startRow,
          bottom: existing.bottom || row === endRow,
          left: existing.left || col === startCol,
          right: existing.right || col === endCol,
        });
      }
    }
  });

  // ── Edit logic ──────────────────────────────────────────────────────────────
  const canEdit = (cell: CellDefinition) => {
    if (readOnly) return false;
    if (cell.type === 'sectionHeader') return false;
    // adminOverridable cells: calculated by default, but admin can type a custom value
    if (cell.adminOverridable && isAdmin) return true;
    if (cell.type === 'calculated') return false;
    if (isAdmin && cell.editable) return true;
    if (!cell.editable || cell.adminOnly) return false;
    return true;
  };

  const findNextEditableCell = useCallback((row: number, col: number, direction: 'up' | 'down' | 'left' | 'right'): { row: number; col: number; cell: CellDefinition } | null => {
    let nextRow = row;
    let nextCol = col;
    
    // Try up to 50 cells in the given direction
    for (let i = 0; i < 50; i++) {
      switch (direction) {
        case 'down': nextRow++; break;
        case 'up': nextRow--; break;
        case 'right': nextCol++; break;
        case 'left': nextCol--; break;
      }
      
      if (nextRow < 1 || nextRow > totalRows || nextCol < 0 || nextCol >= totalCols) {
        return null;
      }
      
      const nextCell = getCellAt(nextRow, nextCol);
      if (nextCell && canEdit(nextCell)) {
        return { row: nextRow, col: nextCol, cell: nextCell };
      }
    }
    return null;
  }, [totalRows, totalCols, cells, isAdmin, readOnly]);

  const navigateToCell = useCallback((row: number, col: number, startEditing = false) => {
    const targetCell = getCellAt(row, col);
    if (!targetCell) return;

    setSelectedCell(targetCell.id);
    setSelectedPos({ row, col });

    // Emit cursor position to other users
    onCellSelect?.(targetCell.id);

    if (startEditing && canEdit(targetCell)) {
      const freshValue = sheetDataRef.current[targetCell.id];
      const initVal = getInitEditVal(targetCell, freshValue);
      editingCellRef.current = targetCell.id;
      editValueRef.current = initVal;
      editInitialValueRef.current = initVal;
      setEditingCell(targetCell.id);
      setEditValue(initVal);
    }
  }, [onCellSelect]); // no sheetData dep — uses ref

  // Build the initial string value for an edit input — rounds INR values to integers
  const getInitEditVal = (cell: CellDefinition, rawValue: any): string => {
    if (rawValue === undefined || rawValue === null) return cell.defaultValue ?? '';
    if (cell.format === 'INR') {
      const num = parseFloat(rawValue);
      if (!isNaN(num)) return String(Math.round(num));
    }
    return String(rawValue);
  };

  // Flush the in-progress edit immediately using refs (safe to call any time)
  const flushCurrentEdit = useCallback(() => {
    const cellId = editingCellRef.current;
    if (!cellId) return;
    const domVal = (inputRef.current && 'value' in inputRef.current)
      ? inputRef.current.value
      : editValueRef.current;
    editingCellRef.current = null;
    onCellChange(cellId, domVal);
  }, [onCellChange]);

  const handleCellClick = useCallback((cell: CellDefinition) => {
    // Commit any in-progress edit for a DIFFERENT cell before switching
    if (editingCellRef.current && editingCellRef.current !== cell.id) {
      flushCurrentEdit();
    }

    setSelectedCell(cell.id);
    setSelectedPos({ row: cell.row, col: cell.col });

    // Emit cursor position to other users
    onCellSelect?.(cell.id);

    if (canEdit(cell)) {
      const freshValue = sheetDataRef.current[cell.id];
      const initVal = getInitEditVal(cell, freshValue);
      editingCellRef.current = cell.id;
      editValueRef.current = initVal;
      editInitialValueRef.current = initVal;
      setEditingCell(cell.id);
      setEditValue(initVal);
    } else {
      editingCellRef.current = null;
      setEditingCell(null);
    }
  }, [isAdmin, readOnly, flushCurrentEdit, onCellSelect]); // no sheetData dep

  const handleCellDoubleClick = (cell: CellDefinition) => {
    if (!canEdit(cell)) return;
    const freshValue = sheetDataRef.current[cell.id];
    const initVal = getInitEditVal(cell, freshValue);
    editingCellRef.current = cell.id;
    editValueRef.current = initVal;
    editInitialValueRef.current = initVal;
    setEditingCell(cell.id);
    setEditValue(initVal);
  };

  const commitEdit = useCallback((direction?: 'down' | 'right' | 'up' | 'left') => {
    const cellId = editingCellRef.current;

    // If we're editing, save the value
    if (cellId) {
      // Read from DOM first (most accurate), fall back to tracked ref
      const valueToSave = (inputRef.current && 'value' in inputRef.current)
        ? inputRef.current.value
        : editValueRef.current;

      // Mark as committed so onBlur doesn't double-save
      editingCellRef.current = null;
      keyboardCommittedRef.current = !!direction;

      // Skip save if the value hasn't changed — prevents rounding artefacts
      const valueChanged = valueToSave !== editInitialValueRef.current;
      
      if (valueChanged) {
        onCellChange(cellId, valueToSave);
      }
      
      setEditingCell(null);
    }

    // Navigate to next cell (whether or not we were editing)
    if (direction && selectedPos) {
      const next = findNextEditableCell(selectedPos.row, selectedPos.col, direction);
      if (next) {
        navigateToCell(next.row, next.col, true);
      }
    }
  }, [onCellChange, selectedPos, findNextEditableCell, navigateToCell]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      commitEdit('down');
      e.preventDefault();
    } else if (e.key === 'Tab') {
      commitEdit(e.shiftKey ? 'left' : 'right');
      e.preventDefault();
    } else if (e.key === 'Escape') {
      // Cancel edit without saving — clear all refs to prevent stale commits
      editingCellRef.current = null;
      keyboardCommittedRef.current = true; // prevent onBlur from saving
      setEditingCell(null);
      e.preventDefault();
    } else if (e.key === 'ArrowDown' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      commitEdit('down');
      e.preventDefault();
    } else if (e.key === 'ArrowUp' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      commitEdit('up');
      e.preventDefault();
    } else if (e.key === 'ArrowRight' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      // Only navigate if cursor is at the end of input
      if (inputRef.current && 'selectionStart' in inputRef.current) {
        const input = inputRef.current as HTMLInputElement;
        if (input.selectionStart === input.value.length) {
          commitEdit('right');
          e.preventDefault();
        }
      }
    } else if (e.key === 'ArrowLeft' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      // Only navigate if cursor is at the start of input
      if (inputRef.current && 'selectionStart' in inputRef.current) {
        const input = inputRef.current as HTMLInputElement;
        if (input.selectionStart === 0) {
          commitEdit('left');
          e.preventDefault();
        }
      }
    }
  }, [commitEdit]);

  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      if ('select' in inputRef.current) (inputRef.current as HTMLInputElement).select();
    }
  }, [editingCell]);

  // ── Cell appearance ─────────────────────────────────────────────────────────
  type CellKind = 'header' | 'subHeader' | 'totalRow' | 'calculated' | 'adminOverridable' | 'adminOnly' | 'editable' | 'label';

  const getCellKind = (cell: CellDefinition): CellKind => {
    if (cell.sectionHeader || cell.type === 'sectionHeader') return 'header';
    if (cell.subSectionHeader) return 'subHeader';
    if (cell.totalRow) return 'totalRow';
    if (cell.adminOverridable) return 'adminOverridable'; // orange, like adminOnly but calculated
    if (cell.type === 'calculated') return 'calculated';
    if (cell.adminOnly) return 'adminOnly';
    if (cell.editable) return 'editable';
    return 'label';
  };

  const getCellStyle = (cell: CellDefinition): React.CSSProperties => {
    const kind = getCellKind(cell);
    const baseStyle = STYLES[kind];
    
    // Custom colors for specific headers
    if (kind === 'header') {
      if (cell.label === 'Income') {
        return { ...baseStyle, backgroundColor: '#16a34a' }; // Green for Income
      }
      if (cell.label === 'Expenses' || cell.label === 'Advisor Input') {
        return { ...baseStyle, backgroundColor: '#dc2626' }; // Red for Expenses and Advisor
      }
    }
    
    return baseStyle;
  };

  const STYLES: Record<CellKind, React.CSSProperties> = {
    header:           { backgroundColor: '#1a3c5e', color: '#ffffff', fontWeight: 700, fontSize: 12 },
    subHeader:        { backgroundColor: '#d9d9d9', color: '#1e293b', fontWeight: 600, fontSize: 12, textAlign: 'center' },
    totalRow:         { backgroundColor: '#f4c7b0', color: '#1e293b', fontWeight: 700, fontSize: 12 },
    calculated:       { backgroundColor: '#f0fdf4', color: '#166534', fontStyle: 'italic', fontSize: 12 },
    adminOverridable: { backgroundColor: '#fff7ed', color: '#9a3412', fontStyle: 'italic', fontSize: 12 },
    adminOnly:        { backgroundColor: '#fff7ed', color: '#9a3412', fontSize: 12 },
    editable:         { backgroundColor: '#ffffff', color: '#0f172a', fontSize: 12 },
    label:            { backgroundColor: '#f8fafc', color: '#475569', fontSize: 12 },
  };

  const getBorderStyle = (_cell: CellDefinition, isSelected: boolean) => {
    if (isSelected) return '2px solid #2563eb';
    return '1px solid #a0a0a0';
  };

  // ── Render helpers ──────────────────────────────────────────────────────────
  const renderEditInput = (cell: CellDefinition) => {
    const common: React.CSSProperties = {
      width: '100%', height: '100%', padding: '4px 8px',
      border: 'none', outline: 'none', fontSize: 12,
      backgroundColor: '#eff6ff',
    };

    if (cell.type === 'select') {
      return (
        <select
          ref={inputRef as React.RefObject<HTMLSelectElement>}
          value={editValue}
          onChange={e => {
            const newValue = e.target.value;
            console.log('Select onChange:', newValue);
            setEditValue(newValue);
            // Force immediate commit for select to avoid confusion
            setTimeout(() => {
              onCellChange(editingCell || cell.id, newValue);
              setEditingCell(null);
              // Navigate down after selection
              if (selectedPos) {
                const next = findNextEditableCell(selectedPos.row, selectedPos.col, 'down');
                if (next) {
                  navigateToCell(next.row, next.col, true);
                }
              }
            }, 50);
          }}
          onKeyDown={handleKeyDown}
          style={common}
          autoFocus
        >
          <option value="">Select…</option>
          {cell.selectOptions?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    }

    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type={
          cell.type === 'number' || cell.type === 'currency' ? 'number'
            : cell.type === 'date' ? 'date'
            : 'text'
        }
        value={editValue}
        onChange={e => {
          editValueRef.current = e.target.value;
          setEditValue(e.target.value);
        }}
        onBlur={() => {
          // Skip if a keyboard navigation already committed this edit
          if (keyboardCommittedRef.current) {
            keyboardCommittedRef.current = false;
            return;
          }
          commitEdit();
        }}
        onKeyDown={handleKeyDown}
        style={common}
      />
    );
  };

  const renderValue = (cell: CellDefinition) => {
    const kind = getCellKind(cell);
    const raw = sheetData[cell.id];

    if (kind === 'header') return <span style={{ fontWeight: 700, fontSize: 12, color: '#fff' }}>{cell.label ?? ''}</span>;
    if (kind === 'subHeader') return <span style={{ fontWeight: 600, fontSize: 12, color: '#1e293b', textAlign: 'center', display: 'block', width: '100%' }}>{cell.label ?? ''}</span>;

    if (kind === 'totalRow') {
      const displayVal = (raw !== undefined && raw !== null && raw !== '')
        ? (cell.format === 'INR' ? formatINR(parseFloat(raw) || 0)
          : cell.format === 'percentage' ? formatPercentage(parseFloat(raw) || 0)
          : raw)
        : (cell.label ?? '');
      return <span style={{ fontWeight: 700, fontSize: 12, color: '#1e293b' }}>{displayVal}</span>;
    }

    if (kind === 'label') return <span style={{ fontSize: 12, color: '#475569' }}>{cell.label ?? ''}</span>;

    const empty = raw === undefined || raw === null || raw === '';

    if (empty) {
      if (kind === 'adminOnly' && !isAdmin) {
        return <span style={{ fontSize: 11, color: '#fdba74', fontStyle: 'italic' }}>Filled by advisor</span>;
      }
      return null;
    }

    if (cell.format === 'INR') return <span style={{ fontSize: 12 }}>{formatINR(parseFloat(raw) || 0)}</span>;
    if (cell.format === 'percentage') return <span style={{ fontSize: 12 }}>{formatPercentage(parseFloat(raw) || 0)}</span>;
    if (cell.format === 'date') return <span style={{ fontSize: 12 }}>{formatDate(raw)}</span>;
    return <span style={{ fontSize: 12 }}>{raw}</span>;
  };

  const rowNumberWidth = 44;
  const totalTableWidth =
    rowNumberWidth +
    Array.from({ length: totalCols }).reduce((sum: number, _, i) => sum + (colWidths[i] ?? 120), 0);

  // Resize handle shared styles
  const colResizeHandle: React.CSSProperties = {
    position: 'absolute', right: 0, top: 0,
    width: 5, height: '100%',
    cursor: 'col-resize',
    zIndex: 1,
    userSelect: 'none',
  };
  const rowResizeHandle: React.CSSProperties = {
    position: 'absolute', bottom: 0, left: 0,
    width: '100%', height: 5,
    cursor: 'row-resize',
    zIndex: 1,
    userSelect: 'none',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── Legend ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 20, padding: '6px 16px',
        backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', flexShrink: 0,
      }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginRight: 4 }}>Legend:</span>
        {[
          { bg: '#1a3c5e', color: '#fff', label: 'Section Header' },
          { bg: '#d9d9d9', color: '#1e293b', border: '1px solid #b0b0b0', label: 'Sub-section' },
          { bg: '#f4c7b0', color: '#1e293b', border: '1px solid #e5a887', label: 'Total / Net' },
          { bg: '#ffffff', color: '#0f172a', border: '1px solid #cbd5e1', label: 'Editable' },
          { bg: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', label: 'Auto-calculated' },
          { bg: '#fff7ed', color: '#9a3412', border: '1px solid #fed7aa', label: 'Advisor Only' },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 14, height: 14, borderRadius: 3,
              backgroundColor: item.bg,
              border: (item as any).border ?? '1px solid #e2e8f0',
            }} />
            <span style={{ fontSize: 11, color: '#64748b' }}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* ── Grid ── */}
      <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
        <table
          style={{
            borderCollapse: 'collapse',
            tableLayout: 'fixed',
            minWidth: totalTableWidth,
            width: '100%',
          }}
        >
          <colgroup>
            <col style={{ width: rowNumberWidth }} />
            {Array.from({ length: totalCols }).map((_, i) => (
              <col key={i} style={{ width: colWidths[i] ?? 120 }} />
            ))}
          </colgroup>

          {/* Sticky column-letter header row */}
          <thead>
            <tr>
              <th style={{
                position: 'sticky', top: 0, left: 0, zIndex: 30,
                backgroundColor: '#e2e8f0', border: '1px solid #cbd5e1',
                width: rowNumberWidth, height: DEFAULT_ROW_HEIGHT,
              }} />
              {Array.from({ length: totalCols }).map((_, colIndex) => (
                <th key={colIndex} style={{
                  position: 'sticky', top: 0, zIndex: 20,
                  backgroundColor: '#e2e8f0', border: '1px solid #cbd5e1',
                  height: DEFAULT_ROW_HEIGHT, textAlign: 'center',
                  fontSize: 11, fontWeight: 600, color: '#64748b',
                  userSelect: 'none',
                  // need relative positioning for the resize handle
                  position: 'sticky',
                }}>
                  <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {getColLetter(colIndex)}
                    {/* Column resize handle */}
                    <div
                      style={colResizeHandle}
                      onMouseDown={e => startColResize(colIndex, e)}
                    />
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {Array.from({ length: totalRows }).map((_, rowIndex) => {
              const rowNum = rowIndex + 1;
              const rowHasCells = cells.some(c => c.row === rowNum);
              const rowH = rowHeights[rowNum] ?? DEFAULT_ROW_HEIGHT;

              return (
                <tr key={rowIndex} style={{ height: rowH }}>
                  {/* Sticky row number with row resize handle */}
                  <td style={{
                    position: 'sticky', left: 0, zIndex: 10,
                    backgroundColor: rowHasCells ? '#e2e8f0' : '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    textAlign: 'center', fontSize: 11, fontWeight: 600,
                    color: rowHasCells ? '#475569' : '#cbd5e1',
                    userSelect: 'none', width: rowNumberWidth,
                    // relative for handle
                    position: 'relative' as any,
                  }}>
                    {rowNum}
                    {/* Row resize handle */}
                    <div
                      style={rowResizeHandle}
                      onMouseDown={e => startRowResize(rowNum, e)}
                    />
                  </td>

                  {Array.from({ length: totalCols }).map((_, colIndex) => {
                    const cell = getCellAt(rowNum, colIndex);

                    if (!cell) {
                      const fillerEdges = edgeMap.get(`${rowNum}-${colIndex}`);
                      const THICK_F = '2px solid #000000';
                      const NORM_F  = '1px solid #a0a0a0';
                      
                      // Check if this is in the advisor input column (col 6) and should be gray
                      let backgroundColor = '#ffffff';
                      if (colIndex === 6) {
                        // Check if this row has subsection headers or is a header row where no input applies
                        const rowHasSubSectionHeader = cells.some(c => 
                          c.row === rowNum && c.subSectionHeader
                        );
                        const rowHasSectionHeader = cells.some(c => 
                          c.row === rowNum && c.sectionHeader
                        );
                        
                        if (rowHasSubSectionHeader || rowHasSectionHeader) {
                          backgroundColor = '#d9d9d9'; // Same gray as subsection headers
                        }
                      }
                      
                      return (
                        <td key={colIndex} style={{
                          height: rowH,
                          borderTop:    fillerEdges?.top    ? THICK_F : NORM_F,
                          borderBottom: fillerEdges?.bottom ? THICK_F : NORM_F,
                          borderLeft:   fillerEdges?.left   ? THICK_F : NORM_F,
                          borderRight:  fillerEdges?.right  ? THICK_F : NORM_F,
                          backgroundColor,
                        }} />
                      );
                    }

                    const isSelected = selectedCell === cell.id;
                    const isEditing = editingCell === cell.id;
                    const kind = getCellKind(cell);
                    const editable = canEdit(cell);
                    const cellStyle = getCellStyle(cell);
                    const edges = edgeMap.get(`${rowNum}-${colIndex}`);

                    const THICK = '2px solid #000000';
                    const NORMAL = getBorderStyle(cell, isSelected);
                    const borderTop    = edges?.top    ? THICK : NORMAL;
                    const borderBottom = edges?.bottom ? THICK : NORMAL;
                    const borderLeft   = edges?.left   ? THICK : NORMAL;
                    const borderRight  = edges?.right  ? THICK : NORMAL;

                    // Check if another user has their cursor on this cell
                    const remoteCursor = remoteCursors.find(c => c.cellId === cell.id);

                    // Determine if this cell should span columns for section headers
                    let colSpan = 1;
                    let shouldSkip = false;
                    
                    if (kind === 'header' && cell.sectionHeader) {
                      // Check if this is a section header that should span
                      if (cell.label === 'Income' && cell.col === 0) {
                        colSpan = 2; // Span cols 0-1
                      } else if (cell.label === 'Expenses' && cell.col === 3) {
                        colSpan = 2; // Span cols 3-4
                      } else if (cell.label === '' && 
                        ((cell.col === 1 && cells.find(c => c.row === cell.row && c.col === 0 && c.label === 'Income')) ||
                         (cell.col === 4 && cells.find(c => c.row === cell.row && c.col === 3 && c.label === 'Expenses')))) {
                        // This is an empty cell next to a spanning header, skip it
                        shouldSkip = true;
                      }
                    }
                    
                    // Handle subsection headers
                    if (cell.subSectionHeader && cell.label !== '') {
                      if ((cell.label.includes('Income') || cell.label.includes('Earned')) && cell.col === 0) {
                        colSpan = 2; // Span cols 0-1
                      } else if ((cell.label.includes('Expenses') || cell.label.includes('Fixed') || cell.label.includes('Variable')) && cell.col === 3) {
                        colSpan = 2; // Span cols 3-4
                      }
                    } else if (cell.subSectionHeader && cell.label === '' && 
                      ((cell.col === 1 && cells.find(c => c.row === cell.row && c.col === 0 && c.subSectionHeader && c.label !== '')) ||
                       (cell.col === 4 && cells.find(c => c.row === cell.row && c.col === 3 && c.subSectionHeader && c.label !== '')))) {
                      // This is an empty subsection header cell next to a spanning one, skip it
                      shouldSkip = true;
                    }

                    if (shouldSkip) {
                      return null; // Don't render this cell as it's covered by colspan
                    }

                    return (
                      <td
                        key={cell.id}
                        colSpan={colSpan}
                        onClick={() => handleCellClick(cell)}
                        onDoubleClick={() => handleCellDoubleClick(cell)}
                        title={
                          kind === 'adminOnly' && !isAdmin
                            ? 'This field is filled by your advisor'
                            : cell.adminOverridable && isAdmin
                            ? 'Auto-calculated — click to override'
                            : kind === 'calculated' && !isAdmin
                            ? 'Auto-calculated'
                            : editable
                            ? 'Double-click to edit'
                            : undefined
                        }
                        style={{
                          ...cellStyle,
                          ...(() => {
                            // Apply green/red background to calculated and totalRow cells with INR values
                            const raw = sheetData[cell.id];
                            const isNumericCell = cell.format === 'INR';
                            const isCalculatedOrTotal = kind === 'calculated' || kind === 'totalRow';
                            if (isNumericCell && isCalculatedOrTotal && raw !== undefined && raw !== null && raw !== '') {
                              const num = parseFloat(raw);
                              if (!isNaN(num) && num !== 0) {
                                return { backgroundColor: num > 0 ? '#dcfce7' : '#fee2e2' };
                              }
                            }
                            return {};
                          })(),
                          height: rowH,
                          padding: isEditing ? 0 : '4px 10px',
                          borderTop,
                          borderBottom,
                          borderLeft,
                          borderRight,
                          cursor: editable ? 'text' : 'default',
                          overflow: remoteCursor ? 'visible' : 'hidden',
                          whiteSpace: 'nowrap',
                          verticalAlign: 'middle',
                          boxShadow: remoteCursor
                            ? `inset 0 0 0 2px ${remoteCursor.color}`
                            : kind === 'editable' && !isSelected
                            ? 'inset 3px 0 0 #bfdbfe'
                            : (kind === 'adminOnly' || kind === 'adminOverridable') && !isSelected
                            ? 'inset 3px 0 0 #fb923c'
                            : undefined,
                          position: 'relative',
                          outline: remoteCursor ? `2px solid ${remoteCursor.color}` : undefined,
                          outlineOffset: '-2px',
                          zIndex: remoteCursor ? 5 : undefined,
                        }}
                      >
                        {/* Remote cursor bookmark label */}
                        {remoteCursor && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              backgroundColor: remoteCursor.color,
                              color: 'white',
                              fontSize: 9,
                              fontWeight: 600,
                              padding: '1px 6px',
                              borderRadius: '0 0 6px 0',
                              whiteSpace: 'nowrap',
                              zIndex: 20,
                              pointerEvents: 'none',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                            }}
                          >
                            {remoteCursor.userName}
                          </div>
                        )}
                        {isEditing ? renderEditInput(cell) : renderValue(cell)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

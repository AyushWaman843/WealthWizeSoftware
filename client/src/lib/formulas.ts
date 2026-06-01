export type SheetData = Record<string, any>;
export type AllSheetData = {
  investorInformation: SheetData;
  netWorth: SheetData;
  annualCashFlow: SheetData;
  goals: SheetData;
  planningForGoals: SheetData;
  currentMFsPortfolio: SheetData;
};

export function FV(rate: number, nper: number, pmt: number, pv: number, type: number = 0): number {
  if (rate === 0) {
    return -(pv + pmt * nper);
  }
  
  const pow = Math.pow(1 + rate, nper);
  let fv: number;
  
  if (type === 1) {
    fv = -(pv * pow + pmt * (1 + rate) * (pow - 1) / rate);
  } else {
    fv = -(pv * pow + pmt * (pow - 1) / rate);
  }
  
  return fv;
}

export function PMT(rate: number, nper: number, pv: number, fv: number = 0, type: number = 0): number {
  if (rate === 0) {
    return -(pv + fv) / nper;
  }
  
  const pow = Math.pow(1 + rate, nper);
  let pmt: number;
  
  if (type === 1) {
    pmt = -(fv + pv * pow) * rate / ((1 + rate) * (pow - 1));
  } else {
    pmt = -(fv + pv * pow) * rate / (pow - 1);
  }
  
  return pmt;
}

export function NOMINAL(effectiveRate: number, npery: number): number {
  return npery * (Math.pow(1 + effectiveRate, 1 / npery) - 1);
}

export function calculateSIP(R: number, P: number, F: number, S: number): number {
  if (R <= 0) return 0;
  
  const n = F * 12;
  
  if (S > 0) {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
      const monthlyFactor = Math.pow(1 + P / 12, n - i);
      const stepUpFactor = Math.pow(1 + S, Math.floor((i - 1) / 12));
      sum += monthlyFactor * stepUpFactor;
    }
    return R / sum;
  } else {
    const monthlyRate = P / 12;
    if (monthlyRate === 0) return R / n;
    return R * monthlyRate / (Math.pow(1 + monthlyRate, n) - 1);
  }
}

export function vlookup(key: string, netWorthData: SheetData): number {
  const assetMapping: Record<string, string> = {
    'Cash': 'B2',
    'Deposits': 'B3',
    'Govt Schemes': 'B4',
    'PPF': 'B5',
    'Equity NPS': 'B6',
    'Debt NPS': 'B7',
    'Insurance': 'B8',
    'EPF': 'B9',
    'Equity MF': 'B10',
    'Debt MF': 'B11',
    'Stocks': 'B12',
    'Global Equity': 'B13',
    'Commodities': 'B14',
    'Real Estate': 'B15',
    'Crypto': 'B16',
    'Other': 'B17',
  };
  
  const cellId = assetMapping[key];
  if (!cellId) return 0;
  
  return parseFloat(netWorthData[cellId] || 0);
}

export function sumRange(data: SheetData, cellIds: string[]): number {
  return cellIds.reduce((sum, cellId) => {
    const value = parseFloat(data[cellId] || 0);
    return sum + (isNaN(value) ? 0 : value);
  }, 0);
}

export function parseCellRange(range: string): string[] {
  const match = range.match(/([A-Z]+)(\d+):([A-Z]+)(\d+)/);
  if (!match) return [];
  
  const [, startCol, startRow, endCol, endRow] = match;
  const cells: string[] = [];
  
  const startColNum = startCol.charCodeAt(0) - 65;
  const endColNum = endCol.charCodeAt(0) - 65;
  const startRowNum = parseInt(startRow);
  const endRowNum = parseInt(endRow);
  
  for (let row = startRowNum; row <= endRowNum; row++) {
    for (let col = startColNum; col <= endColNum; col++) {
      cells.push(`${String.fromCharCode(65 + col)}${row}`);
    }
  }
  
  return cells;
}

export function evaluateFormula(
  formula: string,
  sheetData: SheetData,
  allSheets: AllSheetData,
  currentCellId: string,
  _currentSheet: string
): any {
  if (!formula) return 0;
  
  formula = formula.trim();
  if (formula.startsWith('=')) {
    formula = formula.substring(1);
  }
  
  if (formula === 'VLOOKUP_NETWORTH') {
    const rowMatch = currentCellId.match(/\d+/);
    if (!rowMatch) return 0;
    const row = rowMatch[0];
    const lookupKey = sheetData[`J${row}`] || '';
    return vlookup(lookupKey, allSheets.netWorth);
  }
  
  if (formula === 'FV_TAGGED') {
    const rowMatch = currentCellId.match(/\d+/);
    if (!rowMatch) return 0;
    const row = rowMatch[0];
    
    const rate = parseFloat(sheetData[`L${row}`] || 0) / 100;
    const years = parseFloat(sheetData[`F${row}`] || 0);
    const pv = parseFloat(sheetData[`I${row}`] || 0);
    
    return FV(rate, years, 0, -pv, 1);
  }
  
  if (formula === 'LUMPSUM_PV') {
    // Present value of lumpsum needed: Shortfall / (1 + r)^n
    const rowMatch = currentCellId.match(/\d+/);
    if (!rowMatch) return 0;
    const row = rowMatch[0];

    const shortfall = parseFloat(sheetData[`N${row}`] || 0);
    const r = parseFloat(sheetData[`P${row}`] || 0) / 100; // stored as e.g. 12 for 12%
    const n = parseFloat(sheetData[`F${row}`] || 0);       // years

    if (n <= 0) return shortfall;
    if (r <= 0) return shortfall;
    return shortfall / Math.pow(1 + r, n);
  }

  if (formula === 'FV_LUMPSUM') {
    const rowMatch = currentCellId.match(/\d+/);
    if (!rowMatch) return 0;
    const row = rowMatch[0];
    
    const rate = parseFloat(sheetData[`P${row}`] || 0) / 100;
    const years = parseFloat(sheetData[`F${row}`] || 0);
    const pv = parseFloat(sheetData[`O${row}`] || 0);
    
    return FV(rate, years, 0, -pv, 1);
  }
  
  if (formula === 'SIP_MONTHLY') {
    const rowMatch = currentCellId.match(/\d+/);
    if (!rowMatch) return 0;
    const row = rowMatch[0];
    
    const R = parseFloat(sheetData[`R${row}`] || 0);
    const P = parseFloat(sheetData[`P${row}`] || 0) / 100;
    const F = parseFloat(sheetData[`F${row}`] || 0);
    const S = parseFloat(sheetData[`S${row}`] || 0) / 100;
    
    if (R <= 0) return 0;
    
    return calculateSIP(R, P, F, S);
  }
  
  if (formula === 'GOAL_ACHIEVABLE') {
    const rowMatch = currentCellId.match(/\d+/);
    if (!rowMatch) return '';
    const row = rowMatch[0];
    
    const actual = parseFloat(sheetData[`U${row}`] || 0);
    const recommended = parseFloat(sheetData[`T${row}`] || 0);
    
    if (recommended === 0) return 'N/A';
    if (actual >= recommended) return 'Achievable';
    if (actual >= recommended * 0.9) return 'Partially Achievable';
    return 'Not Achievable';
  }
  
  if (formula.startsWith('SUM(')) {
    const rangeMatch = formula.match(/SUM\((.+)\)/);
    if (rangeMatch) {
      const args = rangeMatch[1].split(',').map(s => s.trim());
      let cells: string[] = [];
      
      args.forEach(arg => {
        if (arg.includes(':')) {
          cells = cells.concat(parseCellRange(arg));
        } else {
          cells.push(arg);
        }
      });
      
      return sumRange(sheetData, cells);
    }
  }
  
  formula = formula.replace(/([A-Z]+\d+)/g, (match) => {
    const value = sheetData[match];
    return value !== undefined && value !== '' ? String(value) : '0';
  });
  
  formula = formula.replace(/=/g, '==');
  
  try {
    return eval(formula);
  } catch (e) {
    console.error('Formula evaluation error:', formula, e);
    return 0;
  }
}

export function buildDependencyGraph(cells: Array<{ id: string; formula?: string }>): Map<string, Set<string>> {
  const graph = new Map<string, Set<string>>();
  
  cells.forEach(cell => {
    if (!graph.has(cell.id)) {
      graph.set(cell.id, new Set());
    }
    
    if (cell.formula) {
      const matches = cell.formula.match(/([A-Z]+\d+)/g);
      if (matches) {
        matches.forEach(dep => {
          if (!graph.has(dep)) {
            graph.set(dep, new Set());
          }
          graph.get(dep)!.add(cell.id);
        });
      }
    }
  });
  
  return graph;
}

export function getCalculationOrder(
  changedCellId: string,
  dependencyGraph: Map<string, Set<string>>
): string[] {
  const order: string[] = [];
  const visited = new Set<string>();
  
  function dfs(cellId: string) {
    if (visited.has(cellId)) return;
    visited.add(cellId);
    
    const dependents = dependencyGraph.get(cellId);
    if (dependents) {
      dependents.forEach(dep => dfs(dep));
    }
    
    order.push(cellId);
  }
  
  dfs(changedCellId);
  return order;
}

export function recalculateSheet(
  sheetData: SheetData,
  cells: Array<{ id: string; type: string; formula?: string; adminOverridable?: boolean; formulaDeps?: string[] }>,
  allSheets: AllSheetData,
  currentSheet: string,
  changedCellId?: string
): SheetData {
  const newData = { ...sheetData };
  
  cells.forEach(cell => {
    if (cell.type === 'calculated' && cell.formula) {
      if (cell.adminOverridable) {
        const existing = newData[cell.id];
        const hasValue = existing !== undefined && existing !== null && existing !== '';
        if (hasValue) {
          // Only skip if none of this cell's explicit dependencies just changed
          const depChanged = changedCellId && cell.formulaDeps?.includes(changedCellId);
          if (!depChanged) return;
          // A dependency changed — recalculate and overwrite the stored value
        }
      }
      const value = evaluateFormula(cell.formula, newData, allSheets, cell.id, currentSheet);
      newData[cell.id] = value;
    }
  });
  
  return newData;
}

export function formatINR(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return '₹0';
  
  const isNegative = value < 0;
  const absValue = Math.abs(value);
  
  const intPart = absValue.toFixed(0);
  
  let formatted = '';
  const len = intPart.length;
  
  if (len <= 3) {
    formatted = intPart;
  } else {
    const lastThree = intPart.slice(-3);
    const remaining = intPart.slice(0, -3);
    
    formatted = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
  }
  
  return (isNegative ? '-' : '') + '₹' + formatted;
}

export function formatPercentage(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return '0%';
  return value.toFixed(2) + '%';
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  
  return `${day}-${month}-${year}`;
}

export type CellType = 
  | 'text' 
  | 'number' 
  | 'currency' 
  | 'percentage' 
  | 'date' 
  | 'select' 
  | 'calculated'
  | 'sectionHeader';

export interface CellDefinition {
  id: string;
  row: number;
  col: number;
  label?: string;
  type: CellType;
  defaultValue?: any;
  formula?: string;
  editable: boolean;
  format?: 'INR' | 'percentage' | 'date';
  sectionHeader?: boolean;
  mergeAcross?: number;
  selectOptions?: string[];
  adminOnly?: boolean;
  adminOverridable?: boolean;
  formulaDeps?: string[]; // explicit dependency list for adminOverridable cells
  hidden?: boolean;
  // Visual grouping — cells with the same group string get a thick border box drawn around them
  group?: string;
  // Light grey centered sub-header (not navy)
  subSectionHeader?: boolean;
  // Salmon/peach total row
  totalRow?: boolean;
}

export interface SheetDefinition {
  name: string;
  id: string;
  cells: CellDefinition[];
  columnWidths: number[];
}

export const investorInformationSheet: SheetDefinition = {
  name: 'Investor Information',
  id: 'investorInformation',
  columnWidths: [200, 300],
  cells: [
    { id: 'A1', row: 1, col: 0, label: 'Plan Date', type: 'text', editable: false },
    { id: 'B1', row: 1, col: 1, type: 'date', editable: true, format: 'date' },
    { id: 'A2', row: 2, col: 0, label: 'Next Review Date', type: 'text', editable: false },
    { id: 'B2', row: 2, col: 1, type: 'date', editable: true, format: 'date' },
    
    { id: 'A3', row: 3, col: 0, label: 'Self', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B3', row: 3, col: 1, label: '', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'A4', row: 4, col: 0, label: 'Name', type: 'text', editable: false },
    { id: 'B4', row: 4, col: 1, type: 'text', editable: true },
    { id: 'A5', row: 5, col: 0, label: 'Date of Birth', type: 'text', editable: false },
    { id: 'B5', row: 5, col: 1, type: 'date', editable: true, format: 'date' },
    { id: 'A6', row: 6, col: 0, label: 'Occupation', type: 'text', editable: false },
    { id: 'B6', row: 6, col: 1, type: 'select', editable: true, selectOptions: ['Retired', 'Salaried', 'Self-Employed', 'Home Maker', 'Student', 'Other'] },
    
    { id: 'A7', row: 7, col: 0, label: 'Family Member 1', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B7', row: 7, col: 1, label: '', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'A8', row: 8, col: 0, label: 'Name', type: 'text', editable: false },
    { id: 'B8', row: 8, col: 1, type: 'text', editable: true },
    { id: 'A9', row: 9, col: 0, label: 'Date of Birth', type: 'text', editable: false },
    { id: 'B9', row: 9, col: 1, type: 'date', editable: true, format: 'date' },
    { id: 'A10', row: 10, col: 0, label: 'Occupation', type: 'text', editable: false },
    { id: 'B10', row: 10, col: 1, type: 'select', editable: true, selectOptions: ['Retired', 'Salaried', 'Self-Employed', 'Home Maker', 'Student', 'Other'] },
    
    { id: 'A11', row: 11, col: 0, label: 'Family Member 2', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B11', row: 11, col: 1, label: '', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'A12', row: 12, col: 0, label: 'Name', type: 'text', editable: false },
    { id: 'B12', row: 12, col: 1, type: 'text', editable: true },
    { id: 'A13', row: 13, col: 0, label: 'Date of Birth', type: 'text', editable: false },
    { id: 'B13', row: 13, col: 1, type: 'date', editable: true, format: 'date' },
    { id: 'A14', row: 14, col: 0, label: 'Occupation', type: 'text', editable: false },
    { id: 'B14', row: 14, col: 1, type: 'select', editable: true, selectOptions: ['Retired', 'Salaried', 'Self-Employed', 'Home Maker', 'Student', 'Other'] },
    
    { id: 'A15', row: 15, col: 0, label: 'Family Member 3', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B15', row: 15, col: 1, label: '', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'A16', row: 16, col: 0, label: 'Name', type: 'text', editable: false },
    { id: 'B16', row: 16, col: 1, type: 'text', editable: true },
    { id: 'A17', row: 17, col: 0, label: 'Date of Birth', type: 'text', editable: false },
    { id: 'B17', row: 17, col: 1, type: 'date', editable: true, format: 'date' },
    { id: 'A18', row: 18, col: 0, label: 'Occupation', type: 'text', editable: false },
    { id: 'B18', row: 18, col: 1, type: 'select', editable: true, selectOptions: ['Retired', 'Salaried', 'Self-Employed', 'Home Maker', 'Student', 'Other'] },
  ],
};

export const netWorthSheet: SheetDefinition = {
  name: 'Net Worth',
  id: 'netWorth',
  columnWidths: [400, 150, 200, 100, 100, 150, 150],
  cells: [
    { id: 'A1', row: 1, col: 0, label: 'Asset', type: 'text', editable: false, sectionHeader: true },
    { id: 'B1', row: 1, col: 1, label: 'Amount in INR', type: 'text', editable: false, sectionHeader: true },
    { id: 'C1', row: 1, col: 2, label: 'Investor Remarks', type: 'text', editable: false, sectionHeader: true },
    
    { id: 'A2', row: 2, col: 0, label: 'Cash : Bank Balance + Inhand', type: 'text', editable: false },
    { id: 'B2', row: 2, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C2', row: 2, col: 2, type: 'text', editable: true },
    
    { id: 'A3', row: 3, col: 0, label: 'Deposits : Fixed and/or Recurring', type: 'text', editable: false },
    { id: 'B3', row: 3, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C3', row: 3, col: 2, type: 'text', editable: true },
    
    { id: 'A4', row: 4, col: 0, label: 'Government Schemes', type: 'text', editable: false },
    { id: 'B4', row: 4, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C4', row: 4, col: 2, type: 'text', editable: true },
    
    { id: 'A5', row: 5, col: 0, label: 'Public Provident Fund', type: 'text', editable: false },
    { id: 'B5', row: 5, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C5', row: 5, col: 2, type: 'text', editable: true },
    
    { id: 'A6', row: 6, col: 0, label: 'Equity NPS', type: 'text', editable: false },
    { id: 'B6', row: 6, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C6', row: 6, col: 2, type: 'text', editable: true },
    
    { id: 'A7', row: 7, col: 0, label: 'Debt NPS', type: 'text', editable: false },
    { id: 'B7', row: 7, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C7', row: 7, col: 2, type: 'text', editable: true },
    
    { id: 'A8', row: 8, col: 0, label: 'Insurance Policies', type: 'text', editable: false },
    { id: 'B8', row: 8, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C8', row: 8, col: 2, type: 'text', editable: true },
    
    { id: 'A9', row: 9, col: 0, label: 'Employee Provident Fund', type: 'text', editable: false },
    { id: 'B9', row: 9, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C9', row: 9, col: 2, type: 'text', editable: true },
    
    { id: 'A10', row: 10, col: 0, label: 'Equity Mutual Funds', type: 'text', editable: false },
    { id: 'B10', row: 10, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C10', row: 10, col: 2, type: 'text', editable: true },
    
    { id: 'A11', row: 11, col: 0, label: 'Debt Mutual Funds', type: 'text', editable: false },
    { id: 'B11', row: 11, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C11', row: 11, col: 2, type: 'text', editable: true },
    
    { id: 'A12', row: 12, col: 0, label: 'India Direct Stocks + PMS', type: 'text', editable: false },
    { id: 'B12', row: 12, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C12', row: 12, col: 2, type: 'text', editable: true },
    
    { id: 'A13', row: 13, col: 0, label: 'Global: Equity/ESOP/RSU', type: 'text', editable: false },
    { id: 'B13', row: 13, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C13', row: 13, col: 2, type: 'text', editable: true },
    
    { id: 'A14', row: 14, col: 0, label: 'Commodities: Gold & Silver', type: 'text', editable: false },
    { id: 'B14', row: 14, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C14', row: 14, col: 2, type: 'text', editable: true },
    
    { id: 'A15', row: 15, col: 0, label: 'Real Estate', type: 'text', editable: false },
    { id: 'B15', row: 15, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C15', row: 15, col: 2, type: 'text', editable: true },
    
    { id: 'A16', row: 16, col: 0, label: 'Crypto Currency', type: 'text', editable: false },
    { id: 'B16', row: 16, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C16', row: 16, col: 2, type: 'text', editable: true },
    
    { id: 'A17', row: 17, col: 0, label: 'Any Other Investments', type: 'text', editable: false },
    { id: 'B17', row: 17, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C17', row: 17, col: 2, type: 'text', editable: true },
    
    { id: 'A18', row: 18, col: 0, label: 'Total', type: 'text', editable: false, totalRow: true },
    { id: 'B18', row: 18, col: 1, type: 'calculated', editable: false, formula: 'SUM(B2:B17)', format: 'INR', totalRow: true },
    { id: 'C18', row: 18, col: 2, type: 'text', editable: false, totalRow: true },
    
    { id: 'F12', row: 12, col: 5, label: 'Asset Type', type: 'text', editable: false, sectionHeader: true },
    { id: 'G12', row: 12, col: 6, label: 'Amount in INR', type: 'text', editable: false, sectionHeader: true },
    
    { id: 'F13', row: 13, col: 5, label: 'Cash', type: 'text', editable: false },
    { id: 'G13', row: 13, col: 6, type: 'calculated', editable: false, formula: '=B2', format: 'INR' },
    
    { id: 'F14', row: 14, col: 5, label: 'Crypto', type: 'text', editable: false },
    { id: 'G14', row: 14, col: 6, type: 'calculated', editable: false, formula: '=B16', format: 'INR' },
    
    { id: 'F15', row: 15, col: 5, label: 'Debt', type: 'text', editable: false },
    { id: 'G15', row: 15, col: 6, type: 'calculated', editable: false, formula: 'SUM(B3,B4,B5,B7,B8,B9,B11)', format: 'INR' },
    
    { id: 'F16', row: 16, col: 5, label: 'Equity', type: 'text', editable: false },
    { id: 'G16', row: 16, col: 6, type: 'calculated', editable: false, formula: 'SUM(B6,B10,B12,B13)', format: 'INR' },
    
    { id: 'F17', row: 17, col: 5, label: 'Commodities', type: 'text', editable: false },
    { id: 'G17', row: 17, col: 6, type: 'calculated', editable: false, formula: '=B14', format: 'INR' },
    
    { id: 'F18', row: 18, col: 5, label: 'Other', type: 'text', editable: false },
    { id: 'G18', row: 18, col: 6, type: 'calculated', editable: false, formula: '=B17', format: 'INR' },
    
    { id: 'F19', row: 19, col: 5, label: 'Real Estate', type: 'text', editable: false },
    { id: 'G19', row: 19, col: 6, type: 'calculated', editable: false, formula: '=B15', format: 'INR' },
    
    { id: 'F20', row: 20, col: 5, label: 'Total', type: 'text', editable: false, totalRow: true },
    { id: 'G20', row: 20, col: 6, type: 'calculated', editable: false, formula: 'SUM(G13:G19)', format: 'INR', totalRow: true },
    
    { id: 'A21', row: 21, col: 0, label: 'Liabilities', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B21', row: 21, col: 1, label: 'Amount in INR', type: 'text', editable: false, sectionHeader: true },
    { id: 'C21', row: 21, col: 2, label: 'Investor Remarks', type: 'text', editable: false, sectionHeader: true },
    
    { id: 'A22', row: 22, col: 0, label: 'Current outstanding of Home loan', type: 'text', editable: false },
    { id: 'B22', row: 22, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C22', row: 22, col: 2, type: 'text', editable: true },
    
    { id: 'A23', row: 23, col: 0, label: 'Education loan', type: 'text', editable: false },
    { id: 'B23', row: 23, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C23', row: 23, col: 2, type: 'text', editable: true },
    
    { id: 'A24', row: 24, col: 0, label: 'Personal loan', type: 'text', editable: false },
    { id: 'B24', row: 24, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C24', row: 24, col: 2, type: 'text', editable: true },
    
    { id: 'A25', row: 25, col: 0, label: 'Credit card loans', type: 'text', editable: false },
    { id: 'B25', row: 25, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C25', row: 25, col: 2, type: 'text', editable: true },
    
    { id: 'A26', row: 26, col: 0, label: 'Car loans', type: 'text', editable: false },
    { id: 'B26', row: 26, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C26', row: 26, col: 2, type: 'text', editable: true },
    
    { id: 'A27', row: 27, col: 0, label: 'Any other loans', type: 'text', editable: false },
    { id: 'B27', row: 27, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C27', row: 27, col: 2, type: 'text', editable: true },
    
    { id: 'A28', row: 28, col: 0, label: 'Total Liabilities', type: 'text', editable: false, totalRow: true },
    { id: 'B28', row: 28, col: 1, type: 'calculated', editable: false, formula: 'SUM(B22:B27)', format: 'INR', totalRow: true },
    { id: 'C28', row: 28, col: 2, type: 'text', editable: false, totalRow: true },

    { id: 'A29', row: 29, col: 0, label: 'Current Net Worth', type: 'text', editable: false, totalRow: true },
    { id: 'B29', row: 29, col: 1, type: 'calculated', editable: false, formula: '=B18-B28', format: 'INR', totalRow: true },
    { id: 'C29', row: 29, col: 2, type: 'text', editable: false, totalRow: true },
  ],
};

export const annualCashFlowSheet: SheetDefinition = {
  name: 'Annual Cash Flow',
  id: 'annualCashFlow',
  columnWidths: [300, 150, 30, 300, 150, 30, 250],
  cells: [
    { id: 'A1', row: 1, col: 0, label: 'Income', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B1', row: 1, col: 1, label: '', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'C1', row: 1, col: 3, label: 'Expenses', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'D1', row: 1, col: 4, label: '', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'E1', row: 1, col: 6, label: 'Advisor Input', type: 'sectionHeader', editable: false, sectionHeader: true },
    
    { id: 'A2', row: 2, col: 0, label: 'Earned Income (Annual)', type: 'text', editable: false, subSectionHeader: true },
    { id: 'B2', row: 2, col: 1, label: '', type: 'text', editable: false, subSectionHeader: true },
    { id: 'C2', row: 2, col: 3, label: 'Fixed Expenses (Annual)', type: 'text', editable: false, subSectionHeader: true },
    { id: 'D2', row: 2, col: 4, label: '', type: 'text', editable: false, subSectionHeader: true },
    
    { id: 'A3', row: 3, col: 0, label: '- Salary 1 (Net post tax)', type: 'text', editable: false },
    { id: 'B3', row: 3, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C3', row: 3, col: 3, label: '- Rent / Prop maint. / Prop Taxes', type: 'text', editable: false },
    { id: 'D3', row: 3, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E3', row: 3, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A4', row: 4, col: 0, label: '- Salary 2 (Net post tax)', type: 'text', editable: false },
    { id: 'B4', row: 4, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C4', row: 4, col: 3, label: '- Home Loan EMIs', type: 'text', editable: false },
    { id: 'D4', row: 4, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E4', row: 4, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A5', row: 5, col: 0, label: '- Business/commissions income', type: 'text', editable: false },
    { id: 'B5', row: 5, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C5', row: 5, col: 3, label: '- Car Loan EMI', type: 'text', editable: false },
    { id: 'D5', row: 5, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E5', row: 5, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A6', row: 6, col: 0, label: '- Any other incomes', type: 'text', editable: false },
    { id: 'B6', row: 6, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C6', row: 6, col: 3, label: '- Other EMIs', type: 'text', editable: false },
    { id: 'D6', row: 6, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E6', row: 6, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A7', row: 7, col: 0, label: 'Other Income (Annual)', type: 'text', editable: false, subSectionHeader: true },
    { id: 'B7', row: 7, col: 1, label: '', type: 'text', editable: false, subSectionHeader: true },
    { id: 'C7', row: 7, col: 3, label: '- Education, school or college fees', type: 'text', editable: false },
    { id: 'D7', row: 7, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E7', row: 7, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A8', row: 8, col: 0, label: '- Freelance/consulting income', type: 'text', editable: false },
    { id: 'B8', row: 8, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C8', row: 8, col: 3, label: '- Insurance premiums', type: 'text', editable: false },
    { id: 'D8', row: 8, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E8', row: 8, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A9', row: 9, col: 0, label: '- Rental income', type: 'text', editable: false },
    { id: 'B9', row: 9, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C9', row: 9, col: 3, label: '- House help/driver salaries', type: 'text', editable: false },
    { id: 'D9', row: 9, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E9', row: 9, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A10', row: 10, col: 0, label: '- Dividend/Interest income', type: 'text', editable: false },
    { id: 'B10', row: 10, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C10', row: 10, col: 3, label: '- Parents support', type: 'text', editable: false },
    { id: 'D10', row: 10, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E10', row: 10, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A11', row: 11, col: 0, label: '- Pension', type: 'text', editable: false },
    { id: 'B11', row: 11, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C11', row: 11, col: 3, label: '- Any other Fixed expenses', type: 'text', editable: false },
    { id: 'D11', row: 11, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E11', row: 11, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A12', row: 12, col: 0, label: '- Annuity', type: 'text', editable: false },
    { id: 'B12', row: 12, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C12', row: 12, col: 3, label: 'Variable expenses (Annual)', type: 'text', editable: false, subSectionHeader: true },
    { id: 'D12', row: 12, col: 4, label: '', type: 'text', editable: false, subSectionHeader: true },
    
    { id: 'A13', row: 13, col: 0, label: '- Any other incomes', type: 'text', editable: false },
    { id: 'B13', row: 13, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C13', row: 13, col: 3, label: '- Groceries', type: 'text', editable: false },
    { id: 'D13', row: 13, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E13', row: 13, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A14', row: 14, col: 0, label: '- Annual incentive/Bonus', type: 'text', editable: false },
    { id: 'B14', row: 14, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C14', row: 14, col: 3, label: '- Utilities, Fuel', type: 'text', editable: false },
    { id: 'D14', row: 14, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E14', row: 14, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A15', row: 15, col: 0, label: '.......', type: 'text', editable: false },
    { id: 'B15', row: 15, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C15', row: 15, col: 3, label: '- Medical expenses', type: 'text', editable: false },
    { id: 'D15', row: 15, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E15', row: 15, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A16', row: 16, col: 0, label: '.......', type: 'text', editable: false },
    { id: 'B16', row: 16, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C16', row: 16, col: 3, label: '- Entertainment, Travel and Shopping', type: 'text', editable: false },
    { id: 'D16', row: 16, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E16', row: 16, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A17', row: 17, col: 0, label: '.......', type: 'text', editable: false },
    { id: 'B17', row: 17, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C17', row: 17, col: 3, label: '- Vehicle maintenance/Repairs and Insurance', type: 'text', editable: false },
    { id: 'D17', row: 17, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E17', row: 17, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A18', row: 18, col: 0, label: '.......', type: 'text', editable: false },
    { id: 'B18', row: 18, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C18', row: 18, col: 3, label: '- Charity', type: 'text', editable: false },
    { id: 'D18', row: 18, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E18', row: 18, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A19', row: 19, col: 0, label: '.......', type: 'text', editable: false },
    { id: 'B19', row: 19, col: 1, type: 'currency', editable: true, format: 'INR' },
    { id: 'C19', row: 19, col: 3, label: '- Miscellaneous', type: 'text', editable: false },
    { id: 'D19', row: 19, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: 'E19', row: 19, col: 6, type: 'text', editable: true, adminOnly: true, defaultValue: 'To be filled post discussion with advisor' },
    
    { id: 'A20', row: 20, col: 0, label: 'Total Income', type: 'text', editable: false, totalRow: true },
    { id: 'B20', row: 20, col: 1, type: 'calculated', editable: false, formula: 'SUM(B3:B19)', format: 'INR', totalRow: true },
    { id: 'C20', row: 20, col: 3, label: 'Total Expenses', type: 'text', editable: false, totalRow: true },
    { id: 'D20', row: 20, col: 4, type: 'calculated', editable: false, formula: 'SUM(D3:D19)', format: 'INR', totalRow: true },
    { id: 'E20', row: 20, col: 6, type: 'calculated', editable: false, formula: 'SUM(E3:E19)', format: 'INR', totalRow: true },
    
    { id: 'A21', row: 21, col: 0, label: 'Net Surplus/Deficit', type: 'text', editable: false, totalRow: true },
    { id: 'B21', row: 21, col: 1, type: 'calculated', editable: false, formula: '=B20-D20', format: 'INR', totalRow: true },
  ],
};

export const goalsSheet: SheetDefinition = {
  name: 'Goals',
  id: 'goals',
  columnWidths: [200, 120, 100, 80, 120, 80, 150, 120, 120, 120, 120, 120, 150, 120, 120, 120, 150, 150, 150, 200],
  cells: [
    { id: 'A1', row: 1, col: 0, label: 'Goal', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B1', row: 1, col: 1, label: 'Time Horizon', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'C1', row: 1, col: 2, label: 'Need/Desire', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'D1', row: 1, col: 3, label: 'Priority', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'E1', row: 1, col: 4, label: 'Target Amount', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'F1', row: 1, col: 5, label: 'Target Years', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'H1', row: 1, col: 6, label: 'Tagged Asset', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'I1', row: 1, col: 7, label: 'Current Value', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'L1', row: 1, col: 8, label: 'ROR %', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'M1', row: 1, col: 9, label: 'Target Asset Value', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'N1', row: 1, col: 10, label: 'Shortfall', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'P1', row: 1, col: 11, label: 'Expected ROR', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'O1', row: 1, col: 12, label: 'Lumpsum', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'Q1', row: 1, col: 13, label: 'Lumpsum FV', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'R1', row: 1, col: 14, label: 'Final Shortfall', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'S1', row: 1, col: 15, label: 'Step-up %', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'T1', row: 1, col: 16, label: 'Recommended SIP', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'U1', row: 1, col: 17, label: 'Actual SIP', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'V1', row: 1, col: 18, label: 'Achievable?', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'W1', row: 1, col: 19, label: 'Remarks', type: 'sectionHeader', editable: false, sectionHeader: true },
  ],
};

for (let i = 2; i <= 9; i++) {
  goalsSheet.cells.push(
    { id: `A${i}`, row: i, col: 0, type: 'text', editable: true },
    { id: `B${i}`, row: i, col: 1, type: 'select', editable: true, selectOptions: ['Short Term (<3 years)', 'Medium Term (3-5 years)', 'Long Term (>5 years)'] },
    { id: `C${i}`, row: i, col: 2, type: 'select', editable: true, selectOptions: ['Need', 'Desire'] },
    { id: `D${i}`, row: i, col: 3, type: 'number', editable: true },
    { id: `E${i}`, row: i, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: `F${i}`, row: i, col: 5, type: 'number', editable: true },
    { id: `H${i}`, row: i, col: 6, type: 'text', editable: true, adminOnly: true },
    { id: `I${i}`, row: i, col: 7, type: 'currency', editable: true, format: 'INR', adminOnly: true },
    { id: `L${i}`, row: i, col: 8, type: 'percentage', editable: true, format: 'percentage', adminOnly: true },
    { id: `M${i}`, row: i, col: 9, type: 'calculated', editable: false, formula: 'FV_TAGGED', format: 'INR', adminOnly: true },
    { id: `N${i}`, row: i, col: 10, type: 'calculated', editable: false, formula: `=E${i}-M${i}`, format: 'INR', adminOnly: true },
    { id: `P${i}`, row: i, col: 11, type: 'percentage', editable: true, format: 'percentage', adminOnly: true },
    { id: `O${i}`, row: i, col: 12, type: 'calculated', editable: false, formula: 'LUMPSUM_PV', format: 'INR', adminOnly: true, adminOverridable: true, formulaDeps: [`N${i}`, `P${i}`, `F${i}`] },
    { id: `Q${i}`, row: i, col: 13, type: 'calculated', editable: false, formula: 'FV_LUMPSUM', format: 'INR', adminOnly: true },
    { id: `R${i}`, row: i, col: 14, type: 'calculated', editable: false, formula: `=N${i}-Q${i}`, format: 'INR', adminOnly: true },
    { id: `S${i}`, row: i, col: 15, type: 'percentage', editable: true, format: 'percentage', adminOnly: true },
    { id: `T${i}`, row: i, col: 16, type: 'calculated', editable: false, formula: 'SIP_MONTHLY', format: 'INR', adminOnly: true },
    { id: `U${i}`, row: i, col: 17, type: 'currency', editable: true, format: 'INR', adminOnly: true },
    { id: `V${i}`, row: i, col: 18, type: 'calculated', editable: false, formula: 'GOAL_ACHIEVABLE', adminOnly: true },
    { id: `W${i}`, row: i, col: 19, type: 'text', editable: true, adminOnly: true }
  );
}

export const planningForGoalsSheet: SheetDefinition = {
  name: 'Planning for Goals',
  id: 'planningForGoals',
  columnWidths: Array(10).fill(150),
  cells: [],
};

for (let row = 1; row <= 20; row++) {
  for (let col = 0; col < 10; col++) {
    const colLetter = String.fromCharCode(65 + col);
    planningForGoalsSheet.cells.push({
      id: `${colLetter}${row}`,
      row,
      col,
      type: 'text',
      editable: true,
    });
  }
}

export const currentMFsPortfolioSheet: SheetDefinition = {
  name: 'Current MFs Portfolio Review',
  id: 'currentMFsPortfolio',
  columnWidths: [250, 150, 130, 100, 100, 130, 130, 130, 200],
  cells: [
    { id: 'A1', row: 1, col: 0, label: 'Fund Name', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'B1', row: 1, col: 1, label: 'Category', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'C1', row: 1, col: 2, label: 'Current Value (₹)', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'D1', row: 1, col: 3, label: 'Units', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'E1', row: 1, col: 4, label: 'NAV', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'F1', row: 1, col: 5, label: 'Cost of Acquisition', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'G1', row: 1, col: 6, label: 'Absolute Returns (₹)', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'H1', row: 1, col: 7, label: 'Absolute Returns (%)', type: 'sectionHeader', editable: false, sectionHeader: true },
    { id: 'I1', row: 1, col: 8, label: 'Remarks', type: 'sectionHeader', editable: false, sectionHeader: true },
  ],
};

for (let i = 2; i <= 33; i++) {
  currentMFsPortfolioSheet.cells.push(
    { id: `A${i}`, row: i, col: 0, type: 'text', editable: true },
    { id: `B${i}`, row: i, col: 1, type: 'text', editable: true },
    { id: `C${i}`, row: i, col: 2, type: 'currency', editable: true, format: 'INR' },
    { id: `D${i}`, row: i, col: 3, type: 'number', editable: true },
    { id: `E${i}`, row: i, col: 4, type: 'currency', editable: true, format: 'INR' },
    { id: `F${i}`, row: i, col: 5, type: 'currency', editable: true, format: 'INR' },
    { id: `G${i}`, row: i, col: 6, type: 'calculated', editable: false, formula: `=C${i}-F${i}`, format: 'INR' },
    { id: `H${i}`, row: i, col: 7, type: 'calculated', editable: false, formula: `=(C${i}-F${i})/F${i}*100`, format: 'percentage' },
    { id: `I${i}`, row: i, col: 8, type: 'text', editable: true }
  );
}

currentMFsPortfolioSheet.cells.push(
  { id: 'A34', row: 34, col: 0, label: 'Total', type: 'text', editable: false, sectionHeader: true },
  { id: 'B34', row: 34, col: 1, type: 'text', editable: false },
  { id: 'C34', row: 34, col: 2, type: 'calculated', editable: false, formula: 'SUM(C2:C33)', format: 'INR' },
  { id: 'D34', row: 34, col: 3, type: 'text', editable: false },
  { id: 'E34', row: 34, col: 4, type: 'text', editable: false },
  { id: 'F34', row: 34, col: 5, type: 'calculated', editable: false, formula: 'SUM(F2:F33)', format: 'INR' },
  { id: 'G34', row: 34, col: 6, type: 'calculated', editable: false, formula: 'SUM(G2:G33)', format: 'INR' },
  { id: 'H34', row: 34, col: 7, type: 'text', editable: false },
  { id: 'I34', row: 34, col: 8, type: 'text', editable: false }
);

export const templateSchema = {
  sheets: [
    investorInformationSheet,
    netWorthSheet,
    annualCashFlowSheet,
    goalsSheet,
    planningForGoalsSheet,
    currentMFsPortfolioSheet,
  ],
};

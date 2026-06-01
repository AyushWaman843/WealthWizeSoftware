interface SheetTabsProps {
  sheets: Array<{ name: string; id: string }>;
  activeSheet: string;
  onSheetChange: (sheetId: string) => void;
}

export default function SheetTabs({ sheets, activeSheet, onSheetChange }: SheetTabsProps) {
  const sheetColors: Record<string, string> = {
    investorInformation: '#6366f1', // Indigo
    netWorth: '#10b981', // Emerald
    annualCashFlow: '#f59e0b', // Amber
    goals: '#ec4899', // Pink
    planningForGoals: '#8b5cf6', // Purple
    currentMFsPortfolio: '#06b6d4', // Cyan
  };

  const sheetBackgroundColors: Record<string, string> = {
    investorInformation: '#eef2ff', // Light indigo
    netWorth: '#ecfdf5', // Light emerald
    annualCashFlow: '#fffbeb', // Light amber
    goals: '#fdf2f8', // Light pink
    planningForGoals: '#f3e8ff', // Light purple
    currentMFsPortfolio: '#ecfeff', // Light cyan
  };

  return (
    <div className="flex border-b-2 border-gray-300 bg-gray-50 overflow-x-auto relative pt-1">
      {sheets.map(sheet => {
        const color = sheetColors[sheet.id] || '#6366f1';
        const backgroundColor = sheetBackgroundColors[sheet.id] || '#eef2ff';
        return (
          <button
            key={sheet.id}
            onClick={() => onSheetChange(sheet.id)}
            className={`px-6 py-3 text-sm font-semibold whitespace-nowrap transition-all duration-200 relative ${
              activeSheet === sheet.id
                ? 'shadow-md transform -translate-y-0.5'
                : 'text-textMuted hover:text-textPrimary hover:transform hover:-translate-y-0.5 hover:shadow-sm'
            }`}
            style={{
              backgroundColor: activeSheet === sheet.id ? '#ffffff' : backgroundColor,
              color: activeSheet === sheet.id ? color : '#6b7280',
              border: activeSheet === sheet.id ? `2px solid ${color}` : `1px solid ${color}40`,
              borderBottom: activeSheet === sheet.id ? `4px solid ${color}` : `1px solid ${color}40`,
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              marginBottom: activeSheet === sheet.id ? '-2px' : '0px',
              zIndex: activeSheet === sheet.id ? 10 : 1,
            }}
          >
            <span className="flex items-center gap-2">
              {activeSheet === sheet.id && (
                <div 
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: color }}
                />
              )}
              {sheet.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

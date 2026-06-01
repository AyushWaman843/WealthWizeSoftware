import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usePlan } from '../hooks/usePlan';
import { useRealtimeSync, type RemoteCursor } from '../hooks/useRealtimeSync';
import { templateSchema } from '../lib/templateSchema';
import { recalculateSheet, AllSheetData } from '../lib/formulas';
import SheetTabs from '../components/SheetTabs';
import SheetGrid from '../components/SheetGrid';
import CommitPanel from '../components/CommitPanel';
import VersionHistory from '../components/VersionHistory';
import PieChart from '../components/PieChart';
import type { SheetData, PlanVersion } from '../types';

export default function PlanEditorPage() {
  const { planId } = useParams<{ planId: string }>();
  const navigate = useNavigate();
  const { user, signOut, getAuthToken } = useAuth();
  const { plan, draft, versions, user: planUser, loading, saving, saveDraft, createCommit, getVersion } = usePlan(planId, getAuthToken);

  const [activeSheet, setActiveSheet] = useState('investorInformation');
  const [sheetData, setSheetData] = useState<SheetData>({
    investorInformation: {},
    netWorth: {},
    annualCashFlow: {},
    goals: {},
    planningForGoals: {},
    currentMFsPortfolio: {},
  });
  const [showCommitModal, setShowCommitModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [viewingVersion, setViewingVersion] = useState<PlanVersion | null>(null);
  const [loadingVersion, setLoadingVersion] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Resizable pie chart panel width (for netWorth sheet)
  const [chartPanelWidth, setChartPanelWidth] = useState(400);
  const isResizingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const saveTimeoutRef = useRef<number | undefined>(undefined);
  // Only load draft data on initial mount — never let a server response
  // overwrite local state after the user has started editing
  const hasLoadedInitialDraftRef = useRef(false);

  // Track remote change notifications for toast display
  const [remoteChangeToast, setRemoteChangeToast] = useState<{ userName: string; cellId: string } | null>(null);

  // Use a ref to access sheetData in the realtime callback without re-subscribing
  const sheetDataRef = useRef(sheetData);
  useEffect(() => { sheetDataRef.current = sheetData; }, [sheetData]);

  const activeSheetRef = useRef(activeSheet);
  useEffect(() => { activeSheetRef.current = activeSheet; }, [activeSheet]);

  // Handle remote cell changes from other users
  const handleRemoteCellChange = useCallback((change: { sheetId: string; cellId: string; value: any; userName: string }) => {
    setSheetData(prevData => {
      const newSheetData = {
        ...prevData,
        [change.sheetId]: {
          ...prevData[change.sheetId as keyof SheetData],
          [change.cellId]: change.value,
        },
      };

      // Recalculate formulas for the affected sheet
      const sheetDef = templateSchema.sheets.find(s => s.id === change.sheetId);
      if (sheetDef) {
        const recalculated = recalculateSheet(
          newSheetData[change.sheetId as keyof SheetData],
          sheetDef.cells,
          newSheetData as AllSheetData,
          change.sheetId,
          change.cellId
        );
        newSheetData[change.sheetId as keyof SheetData] = recalculated;
      }

      // Don't save — the remote user's client will save
      return newSheetData;
    });

    // Show a brief toast notification
    setRemoteChangeToast({ userName: change.userName, cellId: change.cellId });
    setTimeout(() => setRemoteChangeToast(null), 2000);
  }, []);

  // Real-time sync with other users
  const { isConnected, connectedUsers, remoteCursors, emitCellChange, emitCursorPosition } = useRealtimeSync({
    planId,
    userId: user?.id,
    userName: user?.email?.split('@')[0] || 'Anonymous',
    onRemoteCellChange: handleRemoteCellChange,
  });

  // Track selected cell to emit cursor position
  const handleCellSelect = useCallback((cellId: string | null) => {
    emitCursorPosition(activeSheet, cellId);
  }, [activeSheet, emitCursorPosition]);

  // Filter remote cursors for current sheet
  const currentSheetCursors = remoteCursors.filter(c => c.sheetId === activeSheet);

  useEffect(() => {
    if (draft?.data && !hasLoadedInitialDraftRef.current) {
      hasLoadedInitialDraftRef.current = true;
      setSheetData(draft.data);
      setLastSaved(new Date());
    }
  }, [draft]);

  const debouncedSave = useCallback((data: SheetData) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveDraft(data).then(() => {
        setLastSaved(new Date());
      });
    }, 2000);
  }, [saveDraft]);

  const handleCellChange = useCallback((cellId: string, value: any) => {
    // Broadcast the change to other users
    emitCellChange(activeSheet, cellId, value);

    setSheetData(prevData => {
      const newSheetData = {
        ...prevData,
        [activeSheet]: {
          ...prevData[activeSheet as keyof SheetData],
          [cellId]: value,
        },
      };

      const currentSheetDef = templateSchema.sheets.find(s => s.id === activeSheet);
      if (currentSheetDef) {
        const recalculated = recalculateSheet(
          newSheetData[activeSheet as keyof SheetData],
          currentSheetDef.cells,
          newSheetData as AllSheetData,
          activeSheet,
          cellId
        );

        newSheetData[activeSheet as keyof SheetData] = recalculated;
      }

      debouncedSave(newSheetData);

      return newSheetData;
    });
  }, [activeSheet, debouncedSave, emitCellChange]);

  const handleCommit = async (message: string, snapshot: SheetData) => {
    await createCommit(message, snapshot);
  };

  const handleViewVersion = async (version: PlanVersion) => {
    setShowHistory(false);
    setLoadingVersion(true);
    try {
      // Fetch the full version including snapshot data
      const fullVersion = await getVersion(version.id);
      if (fullVersion) {
        setViewingVersion(fullVersion);
      } else {
        alert('Failed to load this version');
      }
    } catch (e) {
      alert('Failed to load this version');
    } finally {
      setLoadingVersion(false);
    }
  };

  const handleBackToCurrent = () => {
    setViewingVersion(null);
    if (draft?.data) {
      setSheetData(draft.data);
    }
  };

  // Resize handlers for the chart panel divider
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current || !containerRef.current) return;
      
      const containerRect = containerRef.current.getBoundingClientRect();
      const newWidth = containerRect.right - e.clientX;
      
      // Clamp between 250px and 600px
      const clampedWidth = Math.min(600, Math.max(250, newWidth));
      setChartPanelWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      if (isResizingRef.current) {
        isResizingRef.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Plan not found</h2>
          <button
            onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/dashboard')}
            className="text-accent hover:underline"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const currentSheet = templateSchema.sheets.find(s => s.id === activeSheet);
  const displayData = viewingVersion?.snapshot ?? sheetData;

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <nav className="bg-card border-b border-gray-200 px-6 py-3 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/dashboard')}
            className="text-textMuted hover:text-textPrimary"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-lg font-semibold text-primary">
              {planUser?.full_name || planUser?.email}'s Plan
            </h1>
            <p className="text-xs text-textMuted">
              {saving ? (
                'Saving...'
              ) : lastSaved ? (
                `Last saved ${lastSaved.toLocaleTimeString()}`
              ) : (
                'Loading...'
              )}
            </p>
          </div>

          {/* Realtime connection status and connected users */}
          <div className="flex items-center gap-2 ml-4">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
            <span className="text-xs text-textMuted">
              {isConnected ? 'Live' : 'Offline'}
            </span>
            {connectedUsers.length > 0 && (
              <div className="flex items-center -space-x-2 ml-2">
                {connectedUsers.slice(0, 3).map((u, i) => (
                  <div
                    key={i}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                    style={{ backgroundColor: u.color }}
                    title={u.name}
                  >
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {connectedUsers.length > 3 && (
                  <div className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-xs font-medium border-2 border-white">
                    +{connectedUsers.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {viewingVersion ? (
          <div className="flex items-center gap-4">
            <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg text-sm max-w-xs truncate">
              👁 Viewing: "{viewingVersion.commit_message}"
            </div>
            <button
              onClick={handleBackToCurrent}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 text-sm"
            >
              ← Back to Current
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm"
            >
              History
            </button>
            <button
              onClick={() => setShowCommitModal(true)}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 text-sm"
            >
              Commit
            </button>
            <button
              onClick={signOut}
              className="text-sm text-danger hover:underline"
            >
              Sign Out
            </button>
          </div>
        )}
      </nav>

      <SheetTabs
        sheets={templateSchema.sheets}
        activeSheet={activeSheet}
        onSheetChange={setActiveSheet}
      />

      <div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        <div 
          ref={containerRef}
          style={{ display: 'flex', height: '100%', padding: activeSheet === 'netWorth' ? 16 : 0 }}
        >
          <div style={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
            {currentSheet && (
              <SheetGrid
                cells={currentSheet.cells}
                columnWidths={currentSheet.columnWidths}
                sheetData={displayData[activeSheet as keyof SheetData] || {}}
                onCellChange={handleCellChange}
                onCellSelect={handleCellSelect}
                remoteCursors={currentSheetCursors}
                isAdmin={user?.role === 'admin'}
                readOnly={!!viewingVersion}
              />
            )}
          </div>
          
          {activeSheet === 'netWorth' && (
            <>
              {/* Draggable divider */}
              <div
                onMouseDown={handleResizeStart}
                style={{
                  width: 8,
                  cursor: 'col-resize',
                  backgroundColor: '#e5e7eb',
                  borderRadius: 4,
                  margin: '0 8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background-color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#d1d5db')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#e5e7eb')}
              >
                <div style={{ 
                  width: 4, 
                  height: 40, 
                  backgroundColor: '#9ca3af', 
                  borderRadius: 2 
                }} />
              </div>
              
              {/* Pie chart panel */}
              <div style={{ 
                width: chartPanelWidth,
                flexShrink: 0,
                display: 'flex', 
                alignItems: 'flex-start', 
                paddingTop: 48,
                overflowY: 'auto'
              }}>
              <PieChart
                title="Asset Allocation"
                data={[
                  { 
                    label: 'Cash', 
                    value: Number(displayData.netWorth?.['G13']) || 0,
                    color: '#3b82f6'
                  },
                  { 
                    label: 'Crypto', 
                    value: Number(displayData.netWorth?.['G14']) || 0,
                    color: '#f59e0b'
                  },
                  { 
                    label: 'Debt', 
                    value: Number(displayData.netWorth?.['G15']) || 0,
                    color: '#10b981'
                  },
                  { 
                    label: 'Equity', 
                    value: Number(displayData.netWorth?.['G16']) || 0,
                    color: '#ef4444'
                  },
                  { 
                    label: 'Commodities', 
                    value: Number(displayData.netWorth?.['G17']) || 0,
                    color: '#8b5cf6'
                  },
                  { 
                    label: 'Other', 
                    value: Number(displayData.netWorth?.['G18']) || 0,
                    color: '#ec4899'
                  },
                  { 
                    label: 'Real Estate', 
                    value: Number(displayData.netWorth?.['G19']) || 0,
                    color: '#14b8a6'
                  },
                ]}
              />
              </div>
            </>
          )}
        </div>
      </div>

      {showCommitModal && (
        <CommitPanel
          onCommit={handleCommit}
          onClose={() => setShowCommitModal(false)}
          currentData={sheetData}
        />
      )}

      {showHistory && (
        <VersionHistory
          versions={versions}
          onViewVersion={handleViewVersion}
          onClose={() => setShowHistory(false)}
        />
      )}

      {loadingVersion && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg shadow-xl flex items-center gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-textPrimary font-medium">Loading version...</p>
          </div>
        </div>
      )}

      {/* Toast notification for remote changes */}
      {remoteChangeToast && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-pulse">
          <span className="font-medium">{remoteChangeToast.userName}</span>
          <span className="text-blue-200"> edited {remoteChangeToast.cellId}</span>
        </div>
      )}
    </div>
  );
}

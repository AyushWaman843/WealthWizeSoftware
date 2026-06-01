import type { PlanVersion } from '../types';

interface VersionHistoryProps {
  versions: PlanVersion[];
  onViewVersion: (version: PlanVersion) => void;
  onClose: () => void;
}

export default function VersionHistory({ versions, onViewVersion, onClose }: VersionHistoryProps) {
  function formatDate(dateStr: string) {
    const date = new Date(dateStr);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-card shadow-xl border-l border-gray-200 z-40 overflow-y-auto">
      <div className="sticky top-0 bg-card border-b border-gray-200 p-4 flex justify-between items-center">
        <h3 className="text-lg font-semibold">Version History</h3>
        <button
          onClick={onClose}
          className="text-textMuted hover:text-textPrimary"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-4 space-y-4">
        {versions.length === 0 ? (
          <div className="text-center text-textMuted py-8">
            <p>No commits yet</p>
            <p className="text-sm mt-2">Create your first commit to track changes</p>
          </div>
        ) : (
          versions.map(version => (
            <div
              key={version.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-primary cursor-pointer transition-colors"
              onClick={() => onViewVersion(version)}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                  {version.profiles?.full_name?.charAt(0) || version.profiles?.email.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{version.commit_message}</p>
                  <p className="text-xs text-textMuted mt-1">
                    {version.profiles?.full_name || version.profiles?.email}
                  </p>
                  <p className="text-xs text-textMuted mt-1">{formatDate(version.created_at)}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import type { SheetData } from '../types';

interface CommitPanelProps {
  onCommit: (message: string, snapshot: SheetData) => Promise<void>;
  onClose: () => void;
  currentData: SheetData;
}

export default function CommitPanel({ onCommit, onClose, currentData }: CommitPanelProps) {
  const [message, setMessage] = useState('');
  const [committing, setCommitting] = useState(false);

  async function handleCommit() {
    if (!message.trim()) {
      alert('Please enter a commit message');
      return;
    }

    setCommitting(true);
    try {
      await onCommit(message, currentData);
      onClose();
    } catch (error: any) {
      alert('Failed to create commit: ' + error.message);
    } finally {
      setCommitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card p-6 rounded-lg shadow-xl max-w-md w-full">
        <h3 className="text-xl font-semibold mb-4">Commit Changes</h3>
        <p className="text-sm text-textMuted mb-4">
          Create a snapshot of the current state with a descriptive message.
        </p>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe what changed..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 resize-none"
          rows={3}
        />
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50"
            disabled={committing}
          >
            Cancel
          </button>
          <button
            onClick={handleCommit}
            disabled={committing || !message.trim()}
            className="flex-1 bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {committing ? 'Committing...' : 'Commit'}
          </button>
        </div>
      </div>
    </div>
  );
}

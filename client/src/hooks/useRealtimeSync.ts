import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface RemoteCellChange {
  sheetId: string;
  cellId: string;
  value: any;
  userName: string;
}

interface RemoteUser {
  name: string;
  color: string;
}

export interface RemoteCursor {
  odocketId: string;
  sheetId: string;
  cellId: string;
  userName: string;
  color: string;
}

interface UseRealtimeSyncOptions {
  planId: string | undefined;
  userId: string | undefined;
  userName: string | undefined;
  onRemoteCellChange: (change: RemoteCellChange) => void;
}

export function useRealtimeSync({
  planId,
  userId,
  userName,
  onRemoteCellChange,
}: UseRealtimeSyncOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [connectedUsers, setConnectedUsers] = useState<RemoteUser[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<RemoteCursor[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [myColor, setMyColor] = useState('#3b82f6');

  // Store the callback in a ref so we don't need to reconnect when it changes
  const onRemoteCellChangeRef = useRef(onRemoteCellChange);
  useEffect(() => {
    onRemoteCellChangeRef.current = onRemoteCellChange;
  }, [onRemoteCellChange]);

  useEffect(() => {
    if (!planId || !userId || !userName) return;

    // Create socket connection
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Connected to realtime server');
      setIsConnected(true);

      // Join the plan room
      socket.emit('join-plan', { planId, userId, userName });
    });

    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from realtime server');
      setIsConnected(false);
      setRemoteCursors([]);
    });

    socket.on('users-changed', (users: RemoteUser[]) => {
      setConnectedUsers(users);
    });

    socket.on('your-color', (color: string) => {
      setMyColor(color);
    });

    socket.on('remote-cell-change', (change: RemoteCellChange) => {
      console.log('📥 Remote cell change:', change);
      onRemoteCellChangeRef.current(change);
    });

    socket.on('remote-cursor', (cursor: RemoteCursor) => {
      console.log('📍 Received remote cursor:', cursor);
      setRemoteCursors(prev => {
        // Update or add the cursor for this socket
        const existing = prev.findIndex(c => c.odocketId === cursor.odocketId);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = cursor;
          return updated;
        }
        return [...prev, cursor];
      });
    });

    socket.on('cursor-left', (socketId: string) => {
      setRemoteCursors(prev => prev.filter(c => c.odocketId !== socketId));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [planId, userId, userName]);

  // Emit a cell change to other users
  const emitCellChange = useCallback(
    (sheetId: string, cellId: string, value: any) => {
      if (!socketRef.current || !planId || !userName) return;

      socketRef.current.emit('cell-change', {
        planId,
        sheetId,
        cellId,
        value,
        userName,
      });
    },
    [planId, userName]
  );

  // Emit cursor position when user selects/edits a cell
  const emitCursorPosition = useCallback(
    (sheetId: string, cellId: string | null) => {
      if (!socketRef.current || !planId || !userName) return;

      console.log('📤 Emitting cursor:', { sheetId, cellId, userName, color: myColor });
      socketRef.current.emit('cursor-move', {
        planId,
        sheetId,
        cellId,
        userName,
        color: myColor,
      });
    },
    [planId, userName, myColor]
  );

  return {
    isConnected,
    connectedUsers,
    remoteCursors,
    myColor,
    emitCellChange,
    emitCursorPosition,
  };
}

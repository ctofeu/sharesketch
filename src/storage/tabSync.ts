const CHANNEL_NAME = 'sharesketch_sync_v1';

interface TabSyncMessage {
  type: 'slots_updated';
  senderId: string;
  at: number;
}

export interface TabSyncClient {
  notifyUpdated: () => void;
  close: () => void;
}

function generateTabId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback below
  }
  return `tab_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Lightweight BroadcastChannel notifier so multiple open tabs warn instead of
 * silently overwriting each other's IndexedDB drafts.
 */
export function createTabSyncClient(onExternalUpdate: () => void): TabSyncClient {
  if (typeof BroadcastChannel === 'undefined') {
    return {
      notifyUpdated: () => undefined,
      close: () => undefined,
    };
  }

  const senderId = generateTabId();
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.addEventListener('message', (event: MessageEvent<unknown>) => {
      const data = event.data as Partial<TabSyncMessage> | null;
      if (data && data.type === 'slots_updated' && data.senderId && data.senderId !== senderId) {
        onExternalUpdate();
      }
    });
  } catch {
    channel = null;
  }

  return {
    notifyUpdated: () => {
      if (!channel) return;
      try {
        const msg: TabSyncMessage = { type: 'slots_updated', senderId, at: Date.now() };
        channel.postMessage(msg);
      } catch {
        // Ignore closed channel errors
      }
    },
    close: () => {
      try {
        channel?.close();
      } catch {
        // Ignore
      }
      channel = null;
    },
  };
}

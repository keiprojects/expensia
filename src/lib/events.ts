// Event types for real-time balance updates
export interface BalanceUpdateEvent {
  type: 'BALANCE_UPDATE';
  data: {
    accountId: string;
    previousBalance: string;
    currentBalance: string;
    availableBalance: string | null;
    timestamp: string;
    transactionId?: string;
  };
}

export interface AccountCreatedEvent {
  type: 'ACCOUNT_CREATED';
  data: {
    accountId: string;
    accountName: string;
    accountType: string;
    initialBalance: string;
    timestamp: string;
  };
}

export interface TransactionCreatedEvent {
  type: 'TRANSACTION_CREATED';
  data: {
    transactionId: string;
    accountId: string;
    amount: string;
    type: string;
    description: string;
    timestamp: string;
  };
}

export type BalanceEvent = BalanceUpdateEvent | AccountCreatedEvent | TransactionCreatedEvent;

// Event emitter for server-side events
class EventEmitter {
  private listeners: Map<string, Set<(event: BalanceEvent) => void>> = new Map();
  
  subscribe(userId: string, callback: (event: BalanceEvent) => void) {
    if (!this.listeners.has(userId)) {
      this.listeners.set(userId, new Set());
    }
    this.listeners.get(userId)!.add(callback);
    
    return () => {
      const userListeners = this.listeners.get(userId);
      if (userListeners) {
        userListeners.delete(callback);
        if (userListeners.size === 0) {
          this.listeners.delete(userId);
        }
      }
    };
  }
  
  emit(userId: string, event: BalanceEvent) {
    const userListeners = this.listeners.get(userId);
    if (userListeners) {
      userListeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      });
    }
  }
  
  getUserCount(): number {
    return this.listeners.size;
  }
  
  getListenerCount(userId: string): number {
    return this.listeners.get(userId)?.size || 0;
  }
}

export const balanceEventEmitter = new EventEmitter();
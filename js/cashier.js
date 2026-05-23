// ==================== CASHIER MODULE ====================

const Cashier = {
    state: {
        isOpen: false,
        openingAmount: 0,
        openingDate: null,
        openingUser: null,
        transactions: [],
        closingHistory: []
    },

    loadFromStorage() {
        const saved = localStorage.getItem('pos_cashier');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Cargar todo el estado guardado
                this.state = {
                    isOpen: parsed.isOpen || false,
                    openingAmount: parsed.openingAmount || 0,
                    openingDate: parsed.openingDate || null,
                    openingUser: parsed.openingUser || null,
                    transactions: parsed.transactions || [],
                    closingHistory: parsed.closingHistory || []
                };
            } catch (e) {
                console.error('Error loading cashier state', e);
                this.resetState();
            }
        } else {
            this.resetState();
        }
    },
    
    resetState() {
        this.state = {
            isOpen: false,
            openingAmount: 0,
            openingDate: null,
            openingUser: null,
            transactions: [],
            closingHistory: []
        };
    },

    saveToStorage() {
        localStorage.setItem('pos_cashier', JSON.stringify(this.state));
    },

    openCashier(amount, user) {
        if (this.state.isOpen) {
            throw new Error('La caja ya está abierta');
        }
        if (amount <= 0) {
            throw new Error('El monto de apertura debe ser mayor a 0');
        }
        
        this.state = {
            isOpen: true,
            openingAmount: amount,
            openingDate: new Date().toISOString(),
            openingUser: user,
            transactions: this.state.transactions || [], // Mantener transacciones si las hay?
            closingHistory: this.state.closingHistory || []
        };
        this.saveToStorage();
        return this.state;
    },

    closeCashier() {
        if (!this.state.isOpen) {
            throw new Error('No hay una caja abierta');
        }
        
        const totalSales = this.state.transactions.reduce((sum, t) => sum + (t.total || 0), 0);
        const closingRecord = {
            id: 'close_' + Date.now(),
            closingDate: new Date().toISOString(),
            openingAmount: this.state.openingAmount,
            totalSales: totalSales,
            expectedTotal: this.state.openingAmount + totalSales,
            transactionCount: this.state.transactions.length
        };
        
        this.state.closingHistory.unshift(closingRecord);
        this.state.isOpen = false;
        this.state.openingAmount = 0;
        this.state.openingDate = null;
        this.state.openingUser = null;
        // No borrar transacciones al cerrar, se mantienen para historial
        
        this.saveToStorage();
        return closingRecord;
    },

    addTransaction(transaction) {
        if (!this.state.isOpen) {
            throw new Error('La caja debe estar abierta para registrar ventas');
        }
        
        const newTransaction = {
            id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
            ...transaction,
            timestamp: new Date().toISOString()
        };
        
        this.state.transactions.unshift(newTransaction);
        this.saveToStorage();
        return newTransaction;
    },

    getTransactions(limit = null) {
        const transactions = [...(this.state.transactions || [])];
        return limit ? transactions.slice(0, limit) : transactions;
    },

    getStats() {
        const totalSales = (this.state.transactions || []).reduce((sum, t) => sum + (t.total || 0), 0);
        const totalTransactions = (this.state.transactions || []).length;
        const averageTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0;
        
        return {
            totalSales,
            totalTransactions,
            averageTicket,
            currentFunds: this.state.isOpen ? (this.state.openingAmount || 0) + totalSales : 0,
            isOpen: this.state.isOpen
        };
    },

    getStatus() {
        return {
            isOpen: this.state.isOpen,
            openingAmount: this.state.openingAmount,
            openingDate: this.state.openingDate,
            openingUser: this.state.openingUser
        };
    }
};

// Inicializar - cargar datos guardados
Cashier.loadFromStorage();
import { db } from '../../database';
import type { Transaction } from '../../types';
import type { ITransactionRepository, IFinancialTotals } from '../transaction-repository.interface';

export class TransactionDexieRepository implements ITransactionRepository {
    async getAll(): Promise<Transaction[]> {
        return db.transactions.toArray();
    }

    async getById(id: number): Promise<Transaction | undefined> {
        return db.transactions.get(id);
    }

    async add(item: Omit<Transaction, 'id'>): Promise<number> {
        return db.transactions.add(item as Transaction);
    }

    async update(id: number, changes: Partial<Transaction>): Promise<void> {
        await db.transactions.update(id, changes);
    }

    async delete(id: number): Promise<void> {
        await db.transactions.delete(id);
    }

    async replaceAll(items: Transaction[]): Promise<void> {
        await db.transaction('rw', db.transactions, async () => {
            await db.transactions.clear();
            await db.transactions.bulkPut(items);
        });
    }

    async getOrderedByDateDesc(): Promise<Transaction[]> {
        return db.transactions.orderBy('date').reverse().toArray();
    }

    async getFinancialTotals(): Promise<IFinancialTotals> {
        const rows = await db.transactions.toArray();

        let income = 0;
        let expenses = 0;
        let pendingIncome = 0;
        let pendingExpenses = 0;

        for (const row of rows) {
            if (row.status === 'PAID') {
                if (row.type === 'INCOME') income += row.amount;
                else if (row.type === 'EXPENSE') expenses += row.amount;
            } else if (row.status === 'PENDING') {
                if (row.type === 'INCOME') pendingIncome += row.amount;
                else if (row.type === 'EXPENSE') pendingExpenses += row.amount;
            }
        }

        return {
            income,
            expenses,
            realBalance: income - expenses,
            projectedBalance: income + pendingIncome - expenses - pendingExpenses
        };
    }
}
import type { Transaction } from '../types';
import type { IRepository } from './repository.interface';

export interface IFinancialTotals {
    income: number;
    expenses: number;
    realBalance: number;
    projectedBalance: number;
}

export interface ITransactionRepository extends IRepository<Transaction, number> {
    getOrderedByDateDesc(): Promise<Transaction[]>;
    getFinancialTotals(): Promise<IFinancialTotals>;
}
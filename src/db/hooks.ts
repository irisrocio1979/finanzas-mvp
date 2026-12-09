import { useLiveQuery } from 'dexie-react-hooks';

import { db } from './database';

export function useCategories() {
  return useLiveQuery(
    () => db.categories.orderBy('name').toArray(),
    [],
    []
  );
}

export function useTransactions() {
  return useLiveQuery(
    () => db.transactions.orderBy('date').reverse().toArray(),
    [],
    []
  );
}

export function useTemplates() {
  return useLiveQuery(
    () => db.recurringTemplates.toArray(),
    [],
    []
  );
}

export function useTotals() {
  return useLiveQuery(
    async () => {
      const rows = await db.transactions.toArray();

      const income = rows
        .filter(row =>
          row.type === 'INCOME' &&
          row.status === 'PAID'
        )
        .reduce((sum, row) => sum + row.amount, 0);

      const expenses = rows
        .filter(row =>
          row.type === 'EXPENSE' &&
          row.status === 'PAID'
        )
        .reduce((sum, row) => sum + row.amount, 0);

      const pendingIncome = rows
        .filter(row =>
          row.type === 'INCOME' &&
          row.status === 'PENDING'
        )
        .reduce((sum, row) => sum + row.amount, 0);

      const pendingExpenses = rows
        .filter(row =>
          row.type === 'EXPENSE' &&
          row.status === 'PENDING'
        )
        .reduce((sum, row) => sum + row.amount, 0);

      return {
        income,
        expenses,

        realBalance: income - expenses,

        projectedBalance:
          income +
          pendingIncome -
          expenses -
          pendingExpenses
      };
    },
    [],
    {
      income: 0,
      expenses: 0,
      realBalance: 0,
      projectedBalance: 0
    }
  );
}

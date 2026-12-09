import type {
    Category,
    Transaction
} from '../../db/types';

import { monthKey } from '../../shared/format';

export interface CategoryComparison {
    categoryId: number;
    categoryName: string;
    currentAmount: number;
    previousAverage: number;
    variance: number;
}

export function calculateAnalytics(
    transactions: Transaction[],
    categories: Category[],
    currentDate = new Date()
) {
    const currentMonth = monthKey(currentDate);

    const previousMonths = Array.from(
        { length: 3 },
        (_, index) => {
            const date = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() - index - 1,
                1
            );

            return monthKey(date);
        }
    );

    const expenses = transactions.filter(
        transaction =>
            transaction.type === 'EXPENSE' &&
            transaction.status === 'PAID'
    );

    const currentExpenses = expenses.filter(
        transaction =>
            transaction.date.slice(0, 7) === currentMonth
    );

    const categoryTotals = new Map<number, number>();

    for (const transaction of currentExpenses) {
        const previous =
            categoryTotals.get(transaction.categoryId) ?? 0;

        categoryTotals.set(
            transaction.categoryId,
            previous + transaction.amount
        );
    }

    const comparisons: CategoryComparison[] = [];

    for (const [categoryId, currentAmount] of categoryTotals) {
        const category = categories.find(
            item => item.id === categoryId
        );

        const previousTotals = previousMonths.map(month =>
            expenses
                .filter(transaction =>
                    transaction.categoryId === categoryId &&
                    transaction.date.slice(0, 7) === month
                )
                .reduce((sum, transaction) => sum + transaction.amount, 0)
        );

        const previousAverage =
            previousTotals.reduce((sum, value) => sum + value, 0) / 3;

        const variance = previousAverage === 0
            ? currentAmount > 0 ? 100 : 0
            : ((currentAmount - previousAverage) / previousAverage) * 100;

        comparisons.push({
            categoryId,
            categoryName: category?.name ?? 'Desconocida',
            currentAmount,
            previousAverage,
            variance
        });
    }

    comparisons.sort(
        (a, b) => b.currentAmount - a.currentAmount
    );

    const unnecessary = currentExpenses.filter(transaction => {
        const category = categories.find(
            item => item.id === transaction.categoryId
        );

        return (
            transaction.isUnnecessary ||
            category?.isEssential === false
        );
    });

    return {
        comparisons,
        unnecessary,

        currentTotal: currentExpenses.reduce(
            (sum, transaction) => sum + transaction.amount,
            0
        ),

        unnecessaryTotal: unnecessary.reduce(
            (sum, transaction) => sum + transaction.amount,
            0
        )
    };
}

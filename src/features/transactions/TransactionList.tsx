import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Trash2
} from 'lucide-react';

import { transactionRepository } from '../../db/repositories';
import type { Category, Transaction } from '../../db/types';
import { money, formatDate } from '../../shared/format';
import { Card } from '../../shared/components/Card';
import { Button } from '../../shared/components/Button';

interface TransactionListProps {
  rows: Transaction[];
  categories: Category[];
}

interface TransactionItemProps {
  transaction: Transaction;
  category?: Category;
  onTogglePaid: (transaction: Transaction) => Promise<void>;
  onRemove: (transaction: Transaction) => Promise<void>;
}

function TransactionItem({
  transaction,
  category,
  onTogglePaid,
  onRemove
}: TransactionItemProps) {
  const isIncome = transaction.type === 'INCOME';
  const isPending = transaction.status === 'PENDING';

  return (
    <li className="flex items-center gap-3 py-3">
      <span
        className={`rounded-lg p-2 ${isIncome
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
          }`}
      >
        {isIncome ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
      </span>

      <section className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {transaction.description || category?.name}
        </p>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {category?.name} · {formatDate(transaction.date)}
        </p>
      </section>

      <aside className="text-right">
        <p className="text-sm font-bold">
          {isIncome ? '+' : '-'}
          {money(transaction.amount)}
        </p>

        <span
          className={`text-xs ${isPending
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-emerald-700 dark:text-emerald-400'
            }`}
        >
          {transaction.status === 'PAID' ? 'Pagado' : 'Pendiente'}
        </span>
      </aside>

      <Button
        variant="ghost"
        size="sm"
        title="Cambiar estado"
        onClick={() => void onTogglePaid(transaction)}
        className="text-brand-700 dark:text-teal-400"
      >
        <CheckCircle2 size={18} />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        title="Eliminar"
        onClick={() => void onRemove(transaction)}
        className="text-rose-600 dark:text-rose-400"
      >
        <Trash2 size={18} />
      </Button>
    </li>
  );
}

/**
 * Transaction history list with status toggling and deletion actions.
 */
export default function TransactionList({
  rows,
  categories
}: TransactionListProps) {
  async function togglePaid(transaction: Transaction): Promise<void> {
    await transactionRepository.update(transaction.id!, {
      status: transaction.status === 'PAID' ? 'PENDING' : 'PAID'
    });
  }

  async function remove(transaction: Transaction): Promise<void> {
    if (!confirm('¿Eliminar esta transacción?')) return;

    await transactionRepository.delete(transaction.id!);
  }

  if (!rows.length) {
    return (
      <Card className="py-8 text-center text-slate-500 dark:text-slate-400">
        No existen transacciones registradas.
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="section-title mb-4">Historial de transacciones</h2>

      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {rows.map(transaction => {
          const category = categories.find(
            item => item.id === transaction.categoryId
          );

          return (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              category={category}
              onTogglePaid={togglePaid}
              onRemove={remove}
            />
          );
        })}
      </ul>
    </Card>
  );
}
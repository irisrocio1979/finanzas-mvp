import { db } from '../../db/database';
import type {
    Category,
    Transaction
} from '../../db/types';

import { money, formatDate } from '../../shared/format';

import {
    ArrowDownCircle,
    ArrowUpCircle,
    CheckCircle2,
    Trash2
} from 'lucide-react';

interface Props {
    rows: Transaction[];
    categories: Category[];
}

export default function TransactionList({
    rows,
    categories
}: Props) {
    async function togglePaid(transaction: Transaction) {
        await db.transactions.update(transaction.id!, {
            status: transaction.status === 'PAID' ? 'PENDING' : 'PAID'
        });
    }

    async function remove(transaction: Transaction) {
        if (!confirm('¿Eliminar esta transacción?')) return;

        await db.transactions.delete(transaction.id!);
    }

    if (!rows.length) {
        return (
            <div className="panel py-8 text-center text-slate-500">
                No existen transacciones registradas.
            </div>
        );
    }

    return (
        <div className="panel">
            <h2 className="section-title mb-4">
                Historial de transacciones
            </h2>

            <div className="divide-y">
                {rows.map(transaction => {
                    const category = categories.find(
                        item => item.id === transaction.categoryId
                    );

                    return (
                        <div
                            key={transaction.id}
                            className="flex items-center gap-3 py-3"
                        >
                            <div className={`rounded-lg p-2 ${transaction.type === 'INCOME'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-rose-50 text-rose-700'
                                }`}>
                                {transaction.type === 'INCOME'
                                    ? <ArrowUpCircle size={20} />
                                    : <ArrowDownCircle size={20} />
                                }
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {transaction.description || category?.name}
                                </p>

                                <p className="text-xs text-slate-500">
                                    {category?.name} · {formatDate(transaction.date)}
                                </p>
                            </div>

                            <div className="text-right">
                                <p className="text-sm font-bold">
                                    {transaction.type === 'INCOME' ? '+' : '-'}
                                    {money(transaction.amount)}
                                </p>

                                <span className={`text-xs ${transaction.status === 'PENDING'
                                        ? 'text-amber-600'
                                        : 'text-emerald-700'
                                    }`}>
                                    {transaction.status === 'PAID' ? 'Pagado' : 'Pendiente'}
                                </span>
                            </div>

                            <button
                                title="Cambiar estado"
                                onClick={() => togglePaid(transaction)}
                                className="text-brand-700"
                            >
                                <CheckCircle2 size={18} />
                            </button>

                            <button
                                title="Eliminar"
                                onClick={() => remove(transaction)}
                                className="text-rose-600"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

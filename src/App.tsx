import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import {
  Wallet,
  LayoutDashboard,
  Repeat,
  FileSpreadsheet,
  ArrowDownCircle,
  ArrowUpCircle,
  Clock,
  CheckCircle2
} from 'lucide-react';

import {
  useCategories,
  useTransactions,
  useTemplates,
  useTotals
} from './db/hooks';

import { db } from './db/database';

import TransactionForm from './features/transactions/TransactionForm';
import TransactionList from './features/transactions/TransactionList';
import RecurringManager from './features/recurring/RecurringManager';
import Reports from './features/reports/Reports';

import { calculateAnalytics } from './features/analytics/analytics';

import { money } from './shared/format';

type Page = 'dashboard' | 'recurring' | 'reports';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');

  const categories = useCategories();
  const transactions = useTransactions();
  const templates = useTemplates();
  const totals = useTotals();

  const analytics = useMemo(
    () => calculateAnalytics(transactions, categories),
    [transactions, categories]
  );

  const pending = transactions.filter(
    transaction => transaction.status === 'PENDING'
  );

  const navigation = [
    {
      id: 'dashboard' as const,
      label: 'Inicio',
      icon: LayoutDashboard
    },
    {
      id: 'recurring' as const,
      label: 'Recurrentes',
      icon: Repeat
    },
    {
      id: 'reports' as const,
      label: 'Reportes',
      icon: FileSpreadsheet
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Application header */}
      <header className="sticky top-0 z-20 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-600 p-2 text-white">
              <Wallet size={22} />
            </div>

            <div>
              <h1 className="font-bold">
                Finanzas MVP
              </h1>

              <p className="text-xs text-slate-500">
                Gestión financiera personal
              </p>
            </div>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Almacenamiento local
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[210px_1fr]">

        {/* Desktop navigation */}
        <aside className="hidden md:block">
          <nav className="sticky top-24 space-y-2">

            {navigation.map(item => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`nav-item ${page === item.id ? 'nav-active' : ''
                    }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}

          </nav>

          <div className="mt-8 rounded-xl bg-teal-50 p-4">
            <p className="font-semibold text-teal-900">
              Modo offline
            </p>

            <p className="mt-1 text-xs text-teal-800">
              Tus movimientos se almacenan localmente en este navegador.
            </p>
          </div>
        </aside>

        <main className="min-w-0 space-y-6 pb-20 md:pb-4">

          {page === 'dashboard' && (
            <>
              <div>
                <h2 className="text-2xl font-bold">
                  Resumen financiero
                </h2>

                <p className="text-sm text-slate-500">
                  Tu balance acumulado y movimientos.
                </p>
              </div>

              {/* Financial metrics */}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <Metric
                  title="Saldo real disponible"
                  value={money(totals.realBalance)}
                  icon={<Wallet />}
                />

                <Metric
                  title="Saldo proyectado"
                  value={money(totals.projectedBalance)}
                  icon={<Clock />}
                />

                <Metric
                  title="Ingresos pagados"
                  value={money(totals.income)}
                  icon={<ArrowUpCircle />}
                />

                <Metric
                  title="Gastos pagados"
                  value={money(totals.expenses)}
                  icon={<ArrowDownCircle />}
                />

              </div>

              {/* Transaction registration and history */}
              <div className="grid gap-6 xl:grid-cols-2">

                <TransactionForm categories={categories} />

                <TransactionList
                  rows={transactions.slice(0, 10)}
                  categories={categories}
                />

              </div>

              {/* Pending payments */}
              <section className="panel">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="section-title">
                    Pagos pendientes
                  </h3>

                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-800">
                    {pending.length} pendientes
                  </span>
                </div>

                {pending.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No existen pagos pendientes.
                  </p>
                ) : (
                  <div className="divide-y">
                    {pending.map(transaction => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {transaction.description ||
                              categories.find(
                                category =>
                                  category.id === transaction.categoryId
                              )?.name}
                          </p>

                          <p className="text-sm text-slate-500">
                            {money(transaction.amount)}
                          </p>
                        </div>

                        <button
                          className="btn-secondary flex items-center gap-2"
                          onClick={() =>
                            db.transactions.update(
                              transaction.id!,
                              { status: 'PAID' }
                            )
                          }
                        >
                          <CheckCircle2 size={16} />
                          Marcar pagado
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Expense optimization */}
              <section className="panel space-y-4">
                <div>
                  <h3 className="section-title">
                    Optimización de gastos
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Comparación del mes actual contra el promedio de los tres meses anteriores.
                  </p>
                </div>

                {analytics.comparisons.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Todavía no existen gastos pagados este mes.
                  </p>
                ) : (
                  analytics.comparisons.slice(0, 5).map(item => (
                    <div
                      key={item.categoryId}
                      className="border-t pt-3"
                    >
                      <div className="flex justify-between gap-2 text-sm">
                        <span className="font-semibold">
                          {item.categoryName}
                        </span>

                        <span>
                          {money(item.currentAmount)}
                        </span>
                      </div>

                      <p className={`mt-1 text-xs ${item.variance > 0
                          ? 'text-rose-600'
                          : 'text-emerald-700'
                        }`}>
                        {item.previousAverage === 0
                          ? 'Sin promedio histórico'
                          : `${item.variance > 0 ? '+' : ''}${item.variance.toFixed(1)}% respecto al promedio`}
                      </p>
                    </div>
                  ))
                )}

                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="font-semibold text-amber-900">
                    Gastos optimizables
                  </p>

                  <p className="mt-1 text-xl font-bold text-amber-900">
                    {money(analytics.unnecessaryTotal)}
                  </p>

                  <p className="text-xs text-amber-800">
                    {analytics.unnecessary.length} transacciones no esenciales o marcadas como innecesarias.
                  </p>
                </div>
              </section>
            </>
          )}

          {page === 'recurring' && (
            <>
              <div>
                <h2 className="text-2xl font-bold">
                  Pagos recurrentes
                </h2>

                <p className="text-sm text-slate-500">
                  Administra tus plantillas de pagos mensuales.
                </p>
              </div>

              <RecurringManager
                categories={categories}
                templates={templates}
              />
            </>
          )}

          {page === 'reports' && (
            <>
              <div>
                <h2 className="text-2xl font-bold">
                  Reportes y respaldos
                </h2>

                <p className="text-sm text-slate-500">
                  Consulta, exporta y respalda tus movimientos.
                </p>
              </div>

              <Reports
                rows={transactions}
                categories={categories}
              />
            </>
          )}

        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 border-t bg-white px-2 py-2 md:hidden">

        {navigation.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex flex-col items-center gap-1 py-1 text-xs ${page === item.id
                  ? 'font-semibold text-brand-700'
                  : 'text-slate-500'
                }`}
            >
              <Icon size={20} />
              {item.label}
            </button>
          );
        })}

      </nav>
    </div>
  );
}

interface MetricProps {
  title: string;
  value: string;
  icon: ReactNode;
}

function Metric({
  title,
  value,
  icon
}: MetricProps) {
  return (
    <div className="panel">
      <div className="flex items-center justify-between text-slate-500">
        <span className="text-xs">{title}</span>

        <span className="text-brand-600">
          {icon}
        </span>
      </div>

      <p className="mt-3 text-xl font-bold tracking-tight">
        {value}
      </p>
    </div>
  );
}

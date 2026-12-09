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

import { transactionRepository } from './db/repositories';
import { ThemeProvider } from './shared/context/ThemeContext';
import { ThemeToggle } from './shared/components/ThemeToggle';
import { Card } from './shared/components/Card';
import { Button } from './shared/components/Button';

import TransactionForm from './features/transactions/TransactionForm';
import TransactionList from './features/transactions/TransactionList';
import RecurringManager from './features/recurring/RecurringManager';
import Reports from './features/reports/Reports';

import { calculateAnalytics } from './features/analytics/analytics';
import { money } from './shared/format';

type Page = 'dashboard' | 'recurring' | 'reports';

export default function App() {
  return (
    <ThemeProvider>
      <MainLayout />
    </ThemeProvider>
  );
}

function MainLayout() {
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
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-50">

      {/* Application header with Theme Engine integration */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-700 p-2 text-white dark:bg-teal-600">
              <Wallet size={22} />
            </div>

            <div>
              <h1 className="font-bold">Finanzas MVP</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gestión financiera personal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
              Almacenamiento local
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[210px_1fr]">

        {/* Desktop navigation adaptive variants */}
        <aside className="hidden md:block">
          <nav className="sticky top-24 space-y-2">
            {navigation.map(item => {
              const Icon = item.icon;
              const isActive = page === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${isActive
                      ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900'
                    }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 rounded-xl bg-teal-50 p-4 dark:bg-teal-950/20 border border-teal-100/50 dark:border-teal-900/30">
            <p className="font-semibold text-teal-900 dark:text-teal-400">
              Modo offline
            </p>
            <p className="mt-1 text-xs text-teal-800 dark:text-teal-500">
              Tus movimientos se almacenan localmente en este navegador.
            </p>
          </div>
        </aside>

        <main className="min-w-0 space-y-6 pb-20 md:pb-4">
          {page === 'dashboard' && (
            <>
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Resumen financiero</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Tu balance acumulado y movimientos.
                </p>
              </div>

              {/* Financial metrics using atomic Card components */}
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

              <div className="grid gap-6 xl:grid-cols-2">
                <TransactionForm categories={categories} />
                <TransactionList
                  rows={transactions.slice(0, 10)}
                  categories={categories}
                />
              </div>

              {/* Pending payments section */}
              <Card>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    Pagos pendientes
                  </h3>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                    {pending.length} pendientes
                  </span>
                </div>

                {pending.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No existen pagos pendientes.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pending.map(transaction => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {transaction.description ||
                              categories.find(c => c.id === transaction.categoryId)?.name}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {money(transaction.amount)}
                          </p>
                        </div>

                        <Button
                          variant="secondary"
                          size="sm"
                          className="flex items-center gap-2"
                          onClick={() =>
                            transactionRepository.update(transaction.id!, { status: 'PAID' })
                          }
                        >
                          <CheckCircle2 size={16} />
                          Marcar pagado
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Expense optimization section */}
              <Card className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    Optimización de gastos
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Comparación del mes actual contra el promedio de los tres meses anteriores.
                  </p>
                </div>

                {analytics.comparisons.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Todavía no existen gastos pagados este mes.
                  </p>
                ) : (
                  analytics.comparisons.slice(0, 5).map(item => (
                    <div
                      key={item.categoryId}
                      className="border-t border-slate-200 dark:border-slate-800 pt-3"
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
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                        }`}>
                        {item.previousAverage === 0
                          ? 'Sin promedio histórico'
                          : `${item.variance > 0 ? '+' : ''}${item.variance.toFixed(1)}% respecto al promedio`}
                      </p>
                    </div>
                  ))
                )}

                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-4 border border-amber-200/50 dark:border-amber-900/50">
                  <p className="font-semibold text-amber-900 dark:text-amber-200 text-sm">
                    Gastos optimizables
                  </p>

                  <p className="mt-1 text-xl font-bold text-amber-900 dark:text-amber-100">
                    {money(analytics.unnecessaryTotal)}
                  </p>

                  <p className="text-xs text-amber-800 dark:text-amber-400">
                    {analytics.unnecessary.length} transacciones no esenciales o marcadas como innecesarias.
                  </p>
                </div>
              </Card>
            </>
          )}

          {page === 'recurring' && (
            <>
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Pagos recurrentes
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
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
                <h2 className="text-2xl font-bold tracking-tight">
                  Reportes y respaldos
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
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
      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-3 border-t bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 px-2 py-2 md:hidden shadow-lg">

        {navigation.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex flex-col items-center gap-1 py-1 text-xs transition-colors ${page === item.id
                ? 'font-semibold text-teal-700 dark:text-teal-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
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
    <Card>
      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
        <span className="text-xs font-medium">{title}</span>

        <span className="text-teal-700 dark:text-teal-400">
          {icon}
        </span>
      </div>

      <p className="mt-3 text-xl font-bold tracking-tight">
        {value}
      </p>
    </Card>
  );
}
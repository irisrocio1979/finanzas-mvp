import { useState } from 'react';
import type { FormEvent } from 'react';

import { db } from '../../db/database';

import type {
  Category,
  RecurringTemplate
} from '../../db/types';

import { monthKey, money } from '../../shared/format';

interface Props {
  categories: Category[];
  templates: RecurringTemplate[];
}

export default function RecurringManager({
  categories,
  templates
}: Props) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [day, setDay] = useState('1');

  async function addTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || !categoryId || Number(amount) <= 0) {
      return;
    }

    await db.recurringTemplates.add({
      title: title.trim(),
      amount: Number(amount),
      categoryId: Number(categoryId),
      dayOfMonth: Number(day),
      isActive: true
    });

    setTitle('');
    setAmount('');
    setCategoryId('');
  }

  async function generateMonthlyPending() {
    const now = new Date();
    const currentMonth = monthKey(now);

    let generated = 0;

    await db.transaction(
      'rw',
      db.recurringTemplates,
      db.transactions,
      async () => {
        const active = (await db.recurringTemplates.toArray())
          .filter(template => template.isActive);

        for (const template of active) {
          const exists = await db.transactions
            .where('recurringTemplateId')
            .equals(template.id!)
            .filter(transaction =>
              transaction.date.slice(0, 7) === currentMonth
            )
            .count();

          if (exists > 0) continue;

          const lastDay = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0
          ).getDate();

          const date = new Date(
            now.getFullYear(),
            now.getMonth(),
            Math.min(template.dayOfMonth, lastDay),
            12
          );

          await db.transactions.add({
            type: 'EXPENSE',
            amount: template.amount,
            categoryId: template.categoryId,
            description: template.title,
            date: date.toISOString(),
            status: 'PENDING',
            isUnnecessary: false,
            recurringTemplateId: template.id
          });

          generated++;
        }
      }
    );

    alert(`${generated} pagos pendientes generados.`);
  }

  return (
    <section className="panel space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">
          Plantillas recurrentes
        </h2>

        <button
          className="btn-primary"
          onClick={generateMonthlyPending}
        >
          Generar pendientes del mes
        </button>
      </div>

      <form
        onSubmit={addTemplate}
        className="grid gap-3 sm:grid-cols-2"
      >
        <input
          className="field"
          placeholder="Nombre del pago"
          required
          value={title}
          onChange={event => setTitle(event.target.value)}
        />

        <input
          className="field"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Importe"
          required
          value={amount}
          onChange={event => setAmount(event.target.value)}
        />

        <select
          className="field"
          required
          value={categoryId}
          onChange={event => setCategoryId(event.target.value)}
        >
          <option value="">Seleccionar categoría</option>

          {categories
            .filter(category => category.type === 'EXPENSE')
            .map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>

        <input
          className="field"
          type="number"
          min="1"
          max="31"
          required
          value={day}
          onChange={event => setDay(event.target.value)}
        />

        <button className="btn-primary sm:col-span-2">
          Crear plantilla
        </button>
      </form>

      <div className="divide-y">
        {templates.map((template: RecurringTemplate) => (
          <div
            key={template.id}
            className="flex items-center justify-between py-3"
          >
            <div>
              <p className="font-semibold">
                {template.title}
              </p>

              <p className="text-xs text-slate-500">
                {money(template.amount)} · Día {template.dayOfMonth}
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={template.isActive}
                onChange={event =>
                  db.recurringTemplates.update(
                    template.id!,
                    { isActive: event.target.checked }
                  )
                }
              />

              Activo
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}

import { useState } from 'react';
import type { FormEvent } from 'react';

import { recurringTemplateRepository } from '../../db/repositories';
import type { Category, RecurringTemplate } from '../../db/types';
import { money } from '../../shared/format';
import { Card } from '../../shared/components/Card';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { Select } from '../../shared/components/Select';
import { Label } from '../../shared/components/Label';

interface RecurringManagerProps {
  categories: Category[];
  templates: RecurringTemplate[];
}

/**
 * Recurring payment template management and monthly pending transaction generator view.
 */
export default function RecurringManager({
  categories,
  templates
}: RecurringManagerProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [day, setDay] = useState('1');

  async function addTemplate(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!title.trim() || !categoryId || Number(amount) <= 0) {
      return;
    }

    await recurringTemplateRepository.add({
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

  async function handleGenerateMonthlyPending(): Promise<void> {
    const generated =
      await recurringTemplateRepository.generateMonthlyPending();

    alert(`${generated} pagos pendientes generados.`);
  }

  return (
    <Card className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">Plantillas recurrentes</h2>

        <Button
          variant="primary"
          onClick={() => void handleGenerateMonthlyPending()}
        >
          Generar pendientes del mes
        </Button>
      </header>

      <form onSubmit={addTemplate} className="grid gap-3 sm:grid-cols-2">
        <Input
          placeholder="Nombre del pago"
          required
          value={title}
          onChange={event => setTitle(event.target.value)}
        />

        <Input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Importe"
          required
          value={amount}
          onChange={event => setAmount(event.target.value)}
        />

        <Select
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
        </Select>

        <Input
          type="number"
          min="1"
          max="31"
          required
          value={day}
          onChange={event => setDay(event.target.value)}
        />

        <Button type="submit" variant="primary" className="sm:col-span-2">
          Crear plantilla
        </Button>
      </form>

      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {templates.map(template => (
          <li
            key={template.id}
            className="flex items-center justify-between py-3"
          >
            <section>
              <p className="font-semibold">{template.title}</p>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                {money(template.amount)} · Día {template.dayOfMonth}
              </p>
            </section>

            <Label variant="inline">
              <Input
                type="checkbox"
                checked={template.isActive}
                onChange={event =>
                  void recurringTemplateRepository.update(template.id!, {
                    isActive: event.target.checked
                  })
                }
              />
              Activo
            </Label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

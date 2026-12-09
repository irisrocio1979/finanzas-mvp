import { useState } from 'react';
import type { FormEvent } from 'react';

import { db } from '../../db/database';

import type {
  Category,
  TransactionType,
  TransactionStatus
} from '../../db/types';

import CategorySelect from './CategorySelect';

interface Props {
  categories: Category[];
}

export default function TransactionForm({ categories }: Props) {
  const [type, setType] = useState<TransactionType>('EXPENSE');

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<number>();
  const [description, setDescription] = useState('');

  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA')
  );

  const [status, setStatus] = useState<TransactionStatus>('PAID');

  const [unnecessary, setUnnecessary] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const numericAmount = Number(amount);

    if (!categoryId || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      alert('Verifica el importe y la categoría.');
      return;
    }

    const category = categories.find(item => item.id === categoryId);

    if (!category || category.type !== type) {
      alert('La categoría seleccionada no corresponde al tipo.');
      return;
    }

    await db.transactions.add({
      type,
      amount: numericAmount,
      categoryId,
      description: description.trim(),
      date: new Date(`${date}T12:00:00`).toISOString(),
      status,
      isUnnecessary: type === 'EXPENSE' && unnecessary
    });

    setAmount('');
    setDescription('');
    setCategoryId(undefined);
    setUnnecessary(false);

    alert('Transacción registrada correctamente.');
  }

  return (
    <form onSubmit={submit} className="panel space-y-4">
      <h2 className="section-title">
        Nueva transacción
      </h2>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setType('EXPENSE');
            setCategoryId(undefined);
          }}
          className={`tab ${type === 'EXPENSE' ? 'tab-active' : ''}`}
        >
          Gasto
        </button>

        <button
          type="button"
          onClick={() => {
            setType('INCOME');
            setCategoryId(undefined);
          }}
          className={`tab ${type === 'INCOME' ? 'tab-active' : ''}`}
        >
          Ingreso
        </button>
      </div>

      <label className="label">
        Importe

        <input
          className="field text-lg font-bold"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          required
          placeholder="0.00"
          value={amount}
          onChange={event => setAmount(event.target.value)}
        />
      </label>

      <label className="label">
        Categoría

        <CategorySelect
          categories={categories}
          type={type}
          value={categoryId}
          onChange={setCategoryId}
        />
      </label>

      <label className="label">
        Descripción

        <input
          className="field"
          placeholder="Descripción de la transacción"
          value={description}
          onChange={event => setDescription(event.target.value)}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="label">
          Fecha

          <input
            className="field"
            type="date"
            required
            value={date}
            onChange={event => setDate(event.target.value)}
          />
        </label>

        <label className="label">
          Estado

          <select
            className="field"
            value={status}
            onChange={event =>
              setStatus(event.target.value as TransactionStatus)
            }
          >
            <option value="PAID">Pagado</option>
            <option value="PENDING">Pendiente</option>
          </select>
        </label>
      </div>

      {type === 'EXPENSE' && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={unnecessary}
            onChange={event => setUnnecessary(event.target.checked)}
          />

          Marcar como gasto innecesario
        </label>
      )}

      <button className="btn-primary w-full" type="submit">
        Registrar transacción
      </button>
    </form>
  );
}

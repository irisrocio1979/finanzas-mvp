import { useState } from 'react';
import type { FormEvent } from 'react';

import { transactionRepository } from '../../db/repositories';
import type {
  Category,
  TransactionType,
  TransactionStatus
} from '../../db/types';
import { Card } from '../../shared/components/Card';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { Select } from '../../shared/components/Select';
import { Label } from '../../shared/components/Label';
import CategorySelect from './CategorySelect';

interface TransactionFormProps {
  categories: Category[];
}

/**
 * Form view for creating new income or expense transactions.
 */
export default function TransactionForm({ categories }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('EXPENSE');

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<number>();
  const [description, setDescription] = useState('');

  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [status, setStatus] = useState<TransactionStatus>('PAID');
  const [unnecessary, setUnnecessary] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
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

    await transactionRepository.add({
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
    <Card>
      <form onSubmit={submit} className="space-y-4">
        <h2 className="section-title">Nueva transacción</h2>

        <fieldset
          aria-label="Tipo de transacción"
          className="grid grid-cols-2 gap-2 border-0 p-0"
        >
          <Button
            variant="tab"
            active={type === 'EXPENSE'}
            onClick={() => {
              setType('EXPENSE');
              setCategoryId(undefined);
            }}
          >
            Gasto
          </Button>

          <Button
            variant="tab"
            active={type === 'INCOME'}
            onClick={() => {
              setType('INCOME');
              setCategoryId(undefined);
            }}
          >
            Ingreso
          </Button>
        </fieldset>

        <Label>
          Importe
          <Input
            className="text-lg font-bold"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            required
            placeholder="0.00"
            value={amount}
            onChange={event => setAmount(event.target.value)}
          />
        </Label>

        <section>
          <Label className="mb-1">Categoría</Label>

          <CategorySelect
            categories={categories}
            type={type}
            value={categoryId}
            onChange={setCategoryId}
          />
        </section>

        <Label>
          Descripción
          <Input
            placeholder="Descripción de la transacción"
            value={description}
            onChange={event => setDescription(event.target.value)}
          />
        </Label>

        <section className="grid grid-cols-2 gap-3">
          <Label>
            Fecha
            <Input
              type="date"
              required
              value={date}
              onChange={event => setDate(event.target.value)}
            />
          </Label>

          <Label>
            Estado
            <Select
              value={status}
              onChange={event =>
                setStatus(event.target.value as TransactionStatus)
              }
            >
              <option value="PAID">Pagado</option>
              <option value="PENDING">Pendiente</option>
            </Select>
          </Label>
        </section>

        {type === 'EXPENSE' && (
          <Label variant="inline">
            <Input
              type="checkbox"
              checked={unnecessary}
              onChange={event => setUnnecessary(event.target.checked)}
            />
            Marcar como gasto innecesario
          </Label>
        )}

        <Button variant="primary" className="w-full" type="submit">
          Registrar transacción
        </Button>
      </form>
    </Card>
  );
}
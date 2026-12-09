import { useState } from 'react';

import { db } from '../../db/database';
import { normalizeName } from '../../shared/normalize';

import type {
  Category,
  TransactionType
} from '../../db/types';

interface Props {
  categories: Category[];
  type: TransactionType;
  value: number | undefined;
  onChange: (id: number) => void;
}

export default function CategorySelect({
  categories,
  type,
  value,
  onChange
}: Props) {
  const [search, setSearch] = useState('');

  const filtered = categories.filter(category =>
    category.type === type &&
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  async function createCategory() {
    const name = search.trim();

    if (!name) return;

    const normalizedName = normalizeName(name);

    const existing = await db.categories
      .where('normalizedName')
      .equals(normalizedName)
      .first();

    if (existing) {
      if (existing.type !== type) {
        alert('La categoría ya existe con otro tipo.');
        return;
      }

      onChange(existing.id!);
      setSearch('');
      return;
    }

    try {
      const id = await db.categories.add({
        name,
        normalizedName,
        type,
        isEssential: false,
        icon: 'tag',
        color: '#64748b'
      });

      onChange(id);
      setSearch('');
    } catch {
      alert('No se pudo crear la categoría. Puede que ya exista.');
    }
  }

  return (
    <div className="space-y-2">
      <input
        className="field"
        placeholder="Buscar categoría..."
        value={search}
        onChange={event => setSearch(event.target.value)}
      />

      <select
        className="field"
        required
        value={value ?? ''}
        onChange={event => onChange(Number(event.target.value))}
      >
        <option value="">Seleccionar categoría</option>

        {filtered.map(category => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      {search.trim() &&
        !filtered.some(
          category =>
            category.name.toLowerCase() === search.trim().toLowerCase()
        ) && (
          <button
            type="button"
            className="text-sm font-medium text-brand-700"
            onClick={createCategory}
          >
            + Crear categoría: {search}
          </button>
        )}
    </div>
  );
}

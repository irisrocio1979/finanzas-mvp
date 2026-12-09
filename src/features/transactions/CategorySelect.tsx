import { useState } from 'react';

import { categoryRepository } from '../../db/repositories';
import { normalizeName } from '../../shared/normalize';
import type { Category, TransactionType } from '../../db/types';
import { Input } from '../../shared/components/Input';
import { Select } from '../../shared/components/Select';
import { Button } from '../../shared/components/Button';

interface CategorySelectProps {
  categories: Category[];
  type: TransactionType;
  value: number | undefined;
  onChange: (id: number) => void;
}

/**
 * Searchable category selector with inline persistence for new categories.
 */
export default function CategorySelect({
  categories,
  type,
  value,
  onChange
}: CategorySelectProps) {
  const [search, setSearch] = useState('');

  const filtered = categories.filter(
    category =>
      category.type === type &&
      category.name.toLowerCase().includes(search.toLowerCase())
  );

  async function createCategory(): Promise<void> {
    const name = search.trim();

    if (!name) return;

    const normalizedName = normalizeName(name);
    const existing =
      await categoryRepository.findByNormalizedName(normalizedName);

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
      const id = await categoryRepository.add({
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
    <fieldset className="space-y-2 border-0 p-0">
      <Input
        placeholder="Buscar categoría..."
        value={search}
        onChange={event => setSearch(event.target.value)}
      />

      <Select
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
      </Select>

      {search.trim() &&
        !filtered.some(
          category =>
            category.name.toLowerCase() === search.trim().toLowerCase()
        ) && (
          <Button
            variant="ghost"
            size="sm"
            className="px-0 text-sm font-medium text-brand-700 hover:bg-transparent dark:text-teal-400"
            onClick={() => void createCategory()}
          >
            + Crear categoría: {search}
          </Button>
        )}
    </fieldset>
  );
}
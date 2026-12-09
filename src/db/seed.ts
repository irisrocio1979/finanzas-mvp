import { db } from './database';
import { normalizeName } from '../shared/normalize';

import type { Category } from './types';

const defaultCategories: Omit<Category, 'id'>[] = [
  {
    name: 'Salario',
    normalizedName: 'salario',
    type: 'INCOME',
    isEssential: true,
    icon: 'wallet',
    color: '#0f766e'
  },
  {
    name: 'Otros ingresos',
    normalizedName: 'otros ingresos',
    type: 'INCOME',
    isEssential: false,
    icon: 'plus-circle',
    color: '#0f766e'
  },
  {
    name: 'Vivienda',
    normalizedName: 'vivienda',
    type: 'EXPENSE',
    isEssential: true,
    icon: 'house',
    color: '#2563eb'
  },
  {
    name: 'Alimentación',
    normalizedName: 'alimentacion',
    type: 'EXPENSE',
    isEssential: true,
    icon: 'utensils',
    color: '#2563eb'
  },
  {
    name: 'Transporte',
    normalizedName: 'transporte',
    type: 'EXPENSE',
    isEssential: true,
    icon: 'car',
    color: '#2563eb'
  },
  {
    name: 'Servicios',
    normalizedName: 'servicios',
    type: 'EXPENSE',
    isEssential: true,
    icon: 'zap',
    color: '#2563eb'
  },
  {
    name: 'Salud',
    normalizedName: 'salud',
    type: 'EXPENSE',
    isEssential: true,
    icon: 'heart-pulse',
    color: '#2563eb'
  },
  {
    name: 'Educación',
    normalizedName: 'educacion',
    type: 'EXPENSE',
    isEssential: true,
    icon: 'book-open',
    color: '#2563eb'
  },
  {
    name: 'Entretenimiento',
    normalizedName: 'entretenimiento',
    type: 'EXPENSE',
    isEssential: false,
    icon: 'clapperboard',
    color: '#d97706'
  },
  {
    name: 'Compras',
    normalizedName: 'compras',
    type: 'EXPENSE',
    isEssential: false,
    icon: 'shopping-bag',
    color: '#d97706'
  },
  {
    name: 'Suscripciones',
    normalizedName: 'suscripciones',
    type: 'EXPENSE',
    isEssential: false,
    icon: 'repeat',
    color: '#d97706'
  },
  {
    name: 'Otros gastos',
    normalizedName: 'otros gastos',
    type: 'EXPENSE',
    isEssential: false,
    icon: 'circle-help',
    color: '#d97706'
  }
];

export async function seedDatabase(): Promise<void> {
  await db.transaction('rw', db.categories, async () => {
    if (await db.categories.count() > 0) {
      return;
    }

    await db.categories.bulkAdd(
      defaultCategories.map(category => ({
        ...category,
        normalizedName: normalizeName(category.name)
      }))
    );
  });
}

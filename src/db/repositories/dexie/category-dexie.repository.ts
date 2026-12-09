import { db } from '../../database';
import { normalizeName } from '../../../shared/normalize';
import type { Category } from '../../types';
import type { ICategoryRepository } from '../category-repository.interface';

const defaultCategories: Omit<Category, 'id'>[] = [
    { name: 'Salario', normalizedName: 'salario', type: 'INCOME', isEssential: true, icon: 'wallet', color: '#0f766e' },
    { name: 'Otros ingresos', normalizedName: 'otros ingresos', type: 'INCOME', isEssential: false, icon: 'plus-circle', color: '#0f766e' },
    { name: 'Vivienda', normalizedName: 'vivienda', type: 'EXPENSE', isEssential: true, icon: 'house', color: '#2563eb' },
    { name: 'Alimentación', normalizedName: 'alimentacion', type: 'EXPENSE', isEssential: true, icon: 'utensils', color: '#2563eb' },
    { name: 'Transporte', normalizedName: 'transporte', type: 'EXPENSE', isEssential: true, icon: 'car', color: '#2563eb' },
    { name: 'Servicios', normalizedName: 'servicios', type: 'EXPENSE', isEssential: true, icon: 'zap', color: '#2563eb' },
    { name: 'Salud', normalizedName: 'salud', type: 'EXPENSE', isEssential: true, icon: 'heart-pulse', color: '#2563eb' },
    { name: 'Educación', normalizedName: 'educacion', type: 'EXPENSE', isEssential: true, icon: 'book-open', color: '#2563eb' },
    { name: 'Entretenimiento', normalizedName: 'entretenimiento', type: 'EXPENSE', isEssential: false, icon: 'clapperboard', color: '#d97706' },
    { name: 'Compras', normalizedName: 'compras', type: 'EXPENSE', isEssential: false, icon: 'shopping-bag', color: '#d97706' },
    { name: 'Suscripciones', normalizedName: 'suscripciones', type: 'EXPENSE', isEssential: false, icon: 'repeat', color: '#d97706' },
    { name: 'Otros gastos', normalizedName: 'otros gastos', type: 'EXPENSE', isEssential: false, icon: 'circle-help', color: '#d97706' }
];

export class CategoryDexieRepository implements ICategoryRepository {
    async getAll(): Promise<Category[]> {
        return db.categories.orderBy('name').toArray();
    }

    async getById(id: number): Promise<Category | undefined> {
        return db.categories.get(id);
    }

    async add(item: Omit<Category, 'id'>): Promise<number> {
        return db.categories.add(item as Category);
    }

    async update(id: number, changes: Partial<Category>): Promise<void> {
        await db.categories.update(id, changes);
    }

    async delete(id: number): Promise<void> {
        await db.categories.delete(id);
    }

    async replaceAll(items: Category[]): Promise<void> {
        await db.transaction('rw', db.categories, async () => {
            await db.categories.clear();
            await db.categories.bulkPut(items);
        });
    }

    async findByNormalizedName(normalizedName: string): Promise<Category | undefined> {
        return db.categories.where('normalizedName').equals(normalizedName).first();
    }

    async seedDatabase(): Promise<void> {
        await db.transaction('rw', db.categories, async () => {
            if (await db.categories.count() > 0) return;
            await db.categories.bulkAdd(
                defaultCategories.map(category => ({
                    ...category,
                    normalizedName: normalizeName(category.name)
                }))
            );
        });
    }
}
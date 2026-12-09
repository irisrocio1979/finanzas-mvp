import { db } from '../../db/database';
import type { Category, TransactionType } from '../../db/types';
import { normalizeName } from '../../shared/normalize';

interface CreateCategoryInput {
    name: string;
    type: TransactionType;
    isEssential?: boolean;
    icon?: string;
    color?: string;
}

export async function createCategory(
    input: CreateCategoryInput
): Promise<number> {
    const name = input.name.trim();

    if (!name) {
        throw new Error('El nombre de la categoría es obligatorio.');
    }

    const normalizedName = normalizeName(name);

    return db.transaction('rw', db.categories, async () => {
        const existing = await db.categories
            .where('normalizedName')
            .equals(normalizedName)
            .first();

        if (existing) {
            throw new Error(
                `La categoría "${existing.name}" ya existe.`
            );
        }

        const category: Category = {
            name,
            normalizedName,
            type: input.type,
            isEssential: input.isEssential ?? false,
            icon: input.icon ?? 'tag',
            color: input.color ?? '#64748b'
        };

        return db.categories.add(category);
    });
}

export async function deleteCategory(
    categoryId: number
): Promise<void> {
    await db.transaction(
        'rw',
        db.categories,
        db.transactions,
        async () => {
            const category = await db.categories.get(categoryId);

            if (!category) {
                throw new Error('La categoría no existe.');
            }

            const assignedTransactions = await db.transactions
                .where('categoryId')
                .equals(categoryId)
                .count();

            if (assignedTransactions > 0) {
                throw new Error(
                    `No se puede eliminar "${category.name}" porque está asignada a ${assignedTransactions} registro(s).`
                );
            }

            await db.categories.delete(categoryId);
        }
    );
}

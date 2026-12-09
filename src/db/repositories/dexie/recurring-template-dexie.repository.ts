import { db } from '../../database';
import { monthKey } from '../../../shared/format';
import type { RecurringTemplate } from '../../types';
import type { IRecurringTemplateRepository } from '../recurring-template-repository.interface';

export class RecurringTemplateDexieRepository implements IRecurringTemplateRepository {
  async getAll(): Promise<RecurringTemplate[]> {
    return db.recurringTemplates.toArray();
  }

  async getById(id: number): Promise<RecurringTemplate | undefined> {
    return db.recurringTemplates.get(id);
  }

  async add(item: Omit<RecurringTemplate, 'id'>): Promise<number> {
    return db.recurringTemplates.add(item as RecurringTemplate);
  }

  async update(id: number, changes: Partial<RecurringTemplate>): Promise<void> {
    await db.recurringTemplates.update(id, changes);
  }

  async delete(id: number): Promise<void> {
    await db.recurringTemplates.delete(id);
  }

  async replaceAll(items: RecurringTemplate[]): Promise<void> {
    await db.transaction('rw', db.recurringTemplates, async () => {
      await db.recurringTemplates.clear();
      await db.recurringTemplates.bulkPut(items);
    });
  }

  async generateMonthlyPending(): Promise<number> {
    const now = new Date();
    const currentMonth = monthKey(now);
    let generated = 0;

    /*
     * Coordinates cross-table validations safely inside a read-write transaction scope
     * to eliminate data duplication races during monthly automation generation.
     */
    await db.transaction('rw', db.recurringTemplates, db.transactions, async () => {
      const active = (await db.recurringTemplates.toArray()).filter(t => t.isActive);

      for (const template of active) {
        const exists = await db.transactions
          .where('recurringTemplateId')
          .equals(template.id!)
          .filter(t => t.date.slice(0, 7) === currentMonth)
          .count();

        if (exists > 0) continue;

        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const date = new Date(now.getFullYear(), now.getMonth(), Math.min(template.dayOfMonth, lastDay), 12);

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
    });

    return generated;
  }
}
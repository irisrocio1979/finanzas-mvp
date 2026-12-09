import Dexie, { type Table } from 'dexie';
import type {
  Category,
  Transaction,
  RecurringTemplate
} from './types';

class FinanceDatabase extends Dexie {
  categories!: Table<Category, number>;
  transactions!: Table<Transaction, number>;
  recurringTemplates!: Table<RecurringTemplate, number>;

  constructor() {
    super('FinanzasMVP');

    // Version 1: initial database schema.
    this.version(1).stores({
      categories: '++id,&normalizedName,type',
      transactions: '++id,type,status,date,categoryId,recurringTemplateId',
      recurringTemplates: '++id,categoryId'
    });

    // Version 2: add the name index used by category queries.
    this.version(2).stores({
      categories: '++id,&normalizedName,type,name',
      transactions: '++id,type,status,date,categoryId,recurringTemplateId',
      recurringTemplates: '++id,categoryId'
    });
  }
}

export const db = new FinanceDatabase();

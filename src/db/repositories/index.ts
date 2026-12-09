import { CategoryDexieRepository } from './dexie/category-dexie.repository';
import { TransactionDexieRepository } from './dexie/transaction-dexie.repository';
import { RecurringTemplateDexieRepository } from './dexie/recurring-template-dexie.repository';

/*
 * Dependency Injection Hub Configuration.
 * Instantiates the infrastructure factories. Swap instances here to transition target engines seamlessly.
 */
export const categoryRepository = new CategoryDexieRepository();
export const transactionRepository = new TransactionDexieRepository();
export const recurringTemplateRepository = new RecurringTemplateDexieRepository();

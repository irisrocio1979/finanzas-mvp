import { useLiveQuery } from 'dexie-react-hooks';
import { categoryRepository, transactionRepository, recurringTemplateRepository } from './repositories';

/*
 * Dexie live tracking wrappers. Evaluates the asynchronous pipeline contracts 
 * of the repositories while safely re-triggering React renders when changes strike IndexedDB.
 */

export function useCategories() {
  return useLiveQuery(() => categoryRepository.getAll(), [], []);
}

export function useTransactions() {
  return useLiveQuery(() => transactionRepository.getOrderedByDateDesc(), [], []);
}

export function useTemplates() {
  return useLiveQuery(() => recurringTemplateRepository.getAll(), [], []);
}

export function useTotals() {
  return useLiveQuery(
    () => transactionRepository.getFinancialTotals(),
    [],
    { income: 0, expenses: 0, realBalance: 0, projectedBalance: 0 }
  );
}
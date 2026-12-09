import type { RecurringTemplate } from '../types';
import type { IRepository } from './repository.interface';

export interface IRecurringTemplateRepository extends IRepository<RecurringTemplate, number> {
    generateMonthlyPending(): Promise<number>;
}
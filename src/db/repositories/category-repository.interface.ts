import type { Category } from '../types';
import type { IRepository } from './repository.interface';

export interface ICategoryRepository extends IRepository<Category, number> {
    seedDatabase(): Promise<void>;
}
import type { Category } from '../types';
import type { IRepository } from './repository.interface';

export interface ICategoryRepository extends IRepository<Category, number> {
    findByNormalizedName(normalizedName: string): Promise<Category | undefined>;
    seedDatabase(): Promise<void>;
}
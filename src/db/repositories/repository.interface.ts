/**
 * Generic persistence contract for entity repositories.
 */
export interface IRepository<T, ID = number> {
    getAll(): Promise<T[]>;
    getById(id: ID): Promise<T | undefined>;
    add(item: Omit<T, 'id'>): Promise<ID>;
    update(id: ID, changes: Partial<T>): Promise<void>;
    delete(id: ID): Promise<void>;
    replaceAll(items: T[]): Promise<void>;
}
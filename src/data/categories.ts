export type CategoryId = 'test';

export interface Category {
  id: CategoryId;
  title: string;
  description: string;
}

/** В каркасе оставлена одна тестовая категория для проверки фильтров и каталога. */
export const categories: Category[] = [
  {
    id: 'test',
    title: 'Тестовая категория',
    description: 'Категория-заглушка для проверки каркаса',
  },
];

export const courseCategory: Record<string, CategoryId> = {};

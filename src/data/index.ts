import type { Course } from './types';
import { qaFundamentalsCourse } from './qa-fundamentals';
import { qaAutomationCourse } from './qa-automation';
import { jmeterCourse } from './jmeter';
import { qaSeniorCourse } from './qa-senior';
import { dockerCourse } from './docker';
import { k8sBasicsCourse } from './kubernetes-basics';
import { k8sAdvancedCourse } from './kubernetes-advanced';
import { agentsCourse } from './agents';
import { pythonBasicsCourse } from './python-basics';
import { pythonAdvancedCourse } from './python-advanced';
import { fastapiBackendCourse } from './fastapi-backend';
import { goCourse } from './go';
import { goBasicsCourse } from './go-basics';
import { csharpBasicsCourse } from './csharp-basics';
import { csharpAdvancedCourse } from './csharp-advanced';
import { javaSpringCourse } from './java-spring';
import { javafromzeroCourse } from './java-from-zero';
import { applicationsecurityCourse } from './application-security';
import { csharpDotnetBackendCourse } from './csharp-dotnet-backend';
import { azureCourse } from './azure';
import { platformEngineeringCourse } from './platform-engineering';
import { distributedSystemsCourse } from './distributed-systems';
import { llmEngineeringCourse } from './llm-engineering';
import { networkEngineeringAdvancedCourse } from './network-engineering-advanced';
import { htmlCssCourse } from './html-css';
import { javascriptCourse } from './javascript';
import { typescriptCourse } from './typescript';
import { reactCourse } from './react';
import { nextjsCourse } from './nextjs';
import { frontendPerformanceCourse } from './frontend-performance';
import { nodejsBackendCourse } from './nodejs-backend';
import { jsTestingCourse } from './js-testing';
import { dataEngineeringCourse } from './data-engineering';
import { gitCourse } from './git';
import { linuxCourse } from './linux';
import { storageFilesystemsCourse } from './storage-filesystems';
import { networksCourse } from './networks';
import { cicdBasicsCourse } from './cicd-basics';
import { gitopsCourse } from './gitops';
import { sqlBasicsCourse } from './sql-basics';
import { sqlAdvancedCourse } from './sql-advanced';
import { designCourse } from './design';
import { systemDesignCourse } from './system-design';
import { capstoneProjectCourse } from './capstone-project';
import { apiDesignCourse } from './api-design';
import { validateAllCourses } from './validate';
import { terraformBasicsCourse } from './terraform';
import { postgresqlDeepCourse } from './postgresql';
import { redisCourse } from './redis';
import { mongodbCourse } from './mongodb';
import { ansibleBasicsCourse } from './ansible';
import { kafkaBasicsCourse } from './kafka';
import { csBasicsCourse } from './cs-basics';
import { informaticsBasicsCourse } from './informatics-basics';
import { algorithmsCourse } from './algorithms';
import { observabilityCourse } from './observability';
import { aiPracticalCourse } from './ai-practical';
import { sreCourse } from './sre';
import { awsCloudCourse } from './aws-cloud';
import { rabbitmqNatsCourse } from './rabbitmq-nats';
import { nginxEnvoyCourse } from './nginx-envoy';
import { courseSchema } from './schemas'; // <-- импорт схемы для кастомных курсов

// Базовые курсы, сгруппированные по темам.
// Внутри категории сначала «Новичок», затем «Средний», затем «Продвинутый».
const baseCourses: Course[] = [
  // 1. Фундамент: информатика, инструменты и база для всех
  informaticsBasicsCourse,
  csBasicsCourse,
  linuxCourse,
  storageFilesystemsCourse,
  gitCourse,
  networksCourse,
  networkEngineeringAdvancedCourse,
  algorithmsCourse,

  // 2. Данные: от SQL-основ до аналитики и глубокого PostgreSQL
  sqlBasicsCourse,
  sqlAdvancedCourse,
  dataEngineeringCourse,
  redisCourse,
  mongodbCourse,
  postgresqlDeepCourse,

  // 3. Языки программирования: сначала базовые курсы, затем продвинутые
  pythonBasicsCourse,
  goBasicsCourse,
  csharpBasicsCourse,
  pythonAdvancedCourse,
  fastapiBackendCourse,
  goCourse,
  csharpAdvancedCourse,
  csharpDotnetBackendCourse,
  javafromzeroCourse,
  javaSpringCourse,
  nodejsBackendCourse,

  // 4. Frontend: вёрстка и JS, затем TypeScript, React, Next.js и производительность
  htmlCssCourse,
  javascriptCourse,
  typescriptCourse,
  reactCourse,
  nextjsCourse,
  frontendPerformanceCourse,

  // 5. QA: ручное тестирование, автоматизация и senior-уровень
  qaFundamentalsCourse,
  jsTestingCourse,
  qaAutomationCourse,
  jmeterCourse,
  qaSeniorCourse,

  // 6. Контейнеры и оркестрация
  dockerCourse,
  k8sBasicsCourse,
  k8sAdvancedCourse,

  // 7. IaC и автоматизация
  terraformBasicsCourse,
  ansibleBasicsCourse,

  // 8. CI/CD, наблюдаемость и доставка
  cicdBasicsCourse,
  observabilityCourse,
  kafkaBasicsCourse,
  rabbitmqNatsCourse,
  nginxEnvoyCourse,
  awsCloudCourse,
  azureCourse,
  gitopsCourse,
  sreCourse,
  applicationsecurityCourse,
  platformEngineeringCourse,

  // 9. AI
  aiPracticalCourse,
  agentsCourse,
  llmEngineeringCourse,

  // 10. Архитектура
  designCourse,
  apiDesignCourse,
  systemDesignCourse,
  distributedSystemsCourse,
  capstoneProjectCourse,
];

import { notifyCatalogChanged } from './catalog-events';
import { CUSTOM_COURSES_STORAGE_KEY } from './catalog';

export { CUSTOM_COURSES_STORAGE_KEY };
export const baseSlugs = new Set(baseCourses.map((c) => c.slug));

// Загружаем кастомные курсы из localStorage
function loadCustomCourses(): Course[] {
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: Course[] = [];
    for (const c of parsed) {
      const cleaned: Course = {
        ...c,
        modules: (c.modules || [])
          .map((m: any) => ({
            ...m,
            lessons: (m.lessons || []).filter((l: any) => l.steps && l.steps.length > 0),
          }))
          .filter((m: any) => m.lessons.length > 0),
      };

      if (cleaned.modules.length === 0) continue;

      const result = courseSchema.safeParse(cleaned);
      if (result.success) valid.push(result.data as Course);
      else console.warn('Кастомный курс не прошёл валидацию:', result.error.issues);
    }
    // Один slug — один курс: иначе дубли в `courses` ломают навигацию и прогресс.
    const bySlug = new Map<string, Course>();
    for (const c of valid) {
      if (bySlug.has(c.slug)) {
        console.warn(`Дублирующийся slug кастомного курса «${c.slug}» — оставлена последняя версия`);
      }
      bySlug.set(c.slug, c);
    }
    return [...bySlug.values()];
  } catch {
    return [];
  }
}

function buildCourseList(custom: Course[]): { activeBase: Course[]; all: Course[] } {
  // 1. Кастомные курсы заменяют базовые с тем же slug
  const customSlugs = new Set(custom.map((c) => c.slug));

  // 2. Берём базовые, которых нет среди кастомных
  const activeBase = baseCourses.filter((c) => !customSlugs.has(c.slug));

  // 3. Итоговый список: базовые + кастомные
  return { activeBase, all: [...activeBase, ...custom] };
}

// Массив экспортируется как константа, поэтому обновляем его содержимое
// на месте: компоненты, импортировавшие `courses`, видят актуальный каталог.
export const courses: Course[] = [];

export {
  getCatalogVersion as getCoursesVersion,
  subscribeCatalog as subscribeCourses,
} from './catalog-events';

function applyCourseList(): void {
  const { activeBase, all } = buildCourseList(loadCustomCourses());
  courses.splice(0, courses.length, ...all);
  try {
    validateAllCourses(activeBase);
  } catch (error) {
    // Не роняем всё приложение из-за ошибки контента: детали — в консоль,
    // а данные прогоняются в тестах (integrity/schemas).
    console.error('Ошибки валидации базовых курсов:', error);
  }
}

/**
 * Перечитывает кастомные курсы из localStorage и обновляет каталог.
 * Вызывается редактором после сохранения/удаления локальной копии,
 * чтобы новые курсы появлялись без перезагрузки страницы.
 */
export function refreshCustomCourses(): void {
  applyCourseList();
  notifyCatalogChanged();
}

/**
 * Удаляет только пользовательский курс. Базовые курсы неизменяемы:
 * для локальной копии базового есть «Вернуть оригинал» в редакторе.
 */
export function deleteCustomCourse(slug: string): boolean {
  if (baseSlugs.has(slug)) return false;
  try {
    const raw = localStorage.getItem(CUSTOM_COURSES_STORAGE_KEY);
    const existing: Course[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(existing)) return false;
    const updated = existing.filter((c) => c?.slug !== slug);
    if (updated.length === existing.length) return false;
    localStorage.setItem(CUSTOM_COURSES_STORAGE_KEY, JSON.stringify(updated));
    refreshCustomCourses();
    return true;
  } catch {
    return false;
  }
}

applyCourseList();

export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export * from './types';

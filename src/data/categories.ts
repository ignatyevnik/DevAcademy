export type CategoryId =
  | 'fundamentals'
  | 'data'
  | 'languages'
  | 'frontend'
  | 'qa'
  | 'containers'
  | 'iac'
  | 'delivery'
  | 'ai'
  | 'architecture';

export interface Category {
  id: CategoryId;
  title: string;
  description: string;
}

/** Порядок категорий на главной */
export const categories: Category[] = [
  { id: 'fundamentals', title: 'Фундамент', description: 'Информатика, Git, Linux, сети — база для всех' },
  { id: 'data', title: 'Данные', description: 'SQL, PostgreSQL, аналитика и data engineering' },
  { id: 'languages', title: 'Языки', description: 'Python, Go, C#, Java, Node.js и backend' },
  { id: 'frontend', title: 'Frontend', description: 'HTML, CSS, JavaScript, TypeScript, React и Next.js' },
  { id: 'qa', title: 'QA', description: 'Тестирование, автоматизация, senior' },
  { id: 'containers', title: 'Контейнеры', description: 'Docker и Kubernetes' },
  { id: 'iac', title: 'IaC и автоматизация', description: 'Terraform и Ansible' },
  { id: 'delivery', title: 'CI/CD и доставка', description: 'Пайплайны, GitOps, Kafka' },
  { id: 'ai', title: 'AI', description: 'LLM-агенты' },
  { id: 'architecture', title: 'Архитектура', description: 'SOLID и паттерны' },
];

/** slug → category. Кастомные курсы без записи попадают в «Мои курсы» */
export const courseCategory: Record<string, CategoryId> = {
  'informatics-basics': 'fundamentals',
  'cs-basics': 'fundamentals',
  'storage-filesystems': 'fundamentals',
  'git-basics': 'fundamentals',
  'linux-basics': 'fundamentals',
  'networks-http': 'fundamentals',
  'algorithms': 'fundamentals',

  'sql-basics': 'data',
  'sql-advanced': 'data',
  'postgresql-deep': 'data',
  'redis': 'data',
  'mongodb': 'data',

  'python-basics': 'languages',
  'python-advanced': 'languages',
  'fastapi-backend': 'languages',
  'go': 'languages',
  'go-basics': 'languages',
  'csharp-basics': 'languages',
  'csharp-advanced': 'languages',
  'java-spring': 'languages',
  'java-from-zero': 'languages',
  'csharp-dotnet-backend': 'languages',
  'application-security': 'delivery',
  'azure': 'delivery',
  'platform-engineering': 'delivery',
  'distributed-systems': 'architecture',
  'llm-engineering': 'ai',
  'network-engineering-advanced': 'fundamentals',

  'html-css': 'frontend',
  'javascript': 'frontend',
  'typescript': 'frontend',
  'react': 'frontend',
  'nextjs': 'frontend',
  'frontend-performance': 'frontend',
  'nodejs-backend': 'languages',
  'js-testing': 'qa',
  'data-engineering': 'data',

  'qa-fundamentals': 'qa',
  'qa-automation': 'qa',
  'jmeter': 'qa',
  'qa-senior': 'qa',

  'docker-basics': 'containers',
  'kubernetes-basics': 'containers',
  'kubernetes-advanced': 'containers',

  'terraform-basics': 'iac',
  'ansible-basics': 'iac',

  'cicd-basics': 'delivery',
  'gitops': 'delivery',
  'observability': 'delivery',
  'nginx-envoy': 'delivery',
  'kafka-basics': 'delivery',
  'sre': 'delivery',
  'aws-cloud': 'delivery',
  'rabbitmq-nats': 'delivery',

  'ai-agents': 'ai',
  'ai-practical': 'ai',

  'design-patterns': 'architecture',
  'system-design': 'architecture',
  'api-design': 'architecture',
  'capstone-project': 'architecture',
};

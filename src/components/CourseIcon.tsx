import { cn } from '@/lib/utils';
import type { Course } from '@/data';

// ─────────────────────────────────────────────
// Маленькие badge-компоненты для «advanced» и «senior» иконок
// ─────────────────────────────────────────────

function GearBadge({ accent }: { accent: string }) {
  return (
    <>
      {/* Белый кружок с тонкой обводкой accent — чтобы не сливался с фоном */}
      <circle cx="36" cy="36" r="8" fill="#fff" stroke={accent} strokeWidth="1" />
      {/* Тело шестерёнки: кольцо */}
      <circle cx="36" cy="36" r="3.4" fill="none" stroke={accent} strokeWidth="2.2" />
      {/* 8 зубцов: от r=3.8 до r=6.8, длина 3, толщина 2.2 */}
      <g stroke={accent} strokeWidth="2.2" strokeLinecap="round">
        <line x1="36" y1="29.2" x2="36" y2="32.2" />
        <line x1="36" y1="39.8" x2="36" y2="42.8" />
        <line x1="29.2" y1="36" x2="32.2" y2="36" />
        <line x1="39.8" y1="36" x2="42.8" y2="36" />
        <line x1="31.2" y1="31.2" x2="33.3" y2="33.3" />
        <line x1="38.7" y1="38.7" x2="40.8" y2="40.8" />
        <line x1="40.8" y1="31.2" x2="38.7" y2="33.3" />
        <line x1="33.3" y1="38.7" x2="31.2" y2="40.8" />
      </g>
    </>
  );
}

function StarBadge({ accent }: { accent: string }) {
  return (
    <>
      <circle cx="38" cy="38" r="6" fill="#fff" />
      <path
        d="M38 34l1.1 3h3.2l-2.6 2 1 3-2.7-2-2.7 2 1-3-2.6-2h3.2z"
        fill={accent}
      />
    </>
  );
}


// ─────────────────────────────────────────────
// Основной компонент
// ─────────────────────────────────────────────

export function CourseIcon({
  icon,
  accent,
  className,
}: {
  icon: Course['icon'];
  accent: string;
  className?: string;
}) {
  const cls = cn('shrink-0', className);

  switch (icon) {
    case 'flask':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <path
            d="M19 13h10M21 13v8.2l-6.1 10.3A3.4 3.4 0 0 0 17.9 37h12.2a3.4 3.4 0 0 0 3-5.5L27 21.2V13"
            fill="none"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18.5 27.5h11" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'docker':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="#fff">
            <rect x="12" y="20" width="5" height="5" rx="1" />
            <rect x="18.5" y="20" width="5" height="5" rx="1" />
            <rect x="25" y="20" width="5" height="5" rx="1" />
            <rect x="18.5" y="13.5" width="5" height="5" rx="1" />
            <rect x="25" y="13.5" width="5" height="5" rx="1" />
          </g>
          <path
            d="M9 28.5c.6 4.5 3.2 8 8.4 8h10.2c5.4 0 9-3.4 10.4-8.5l-2.6.2c-1.9 0-3.1-.9-3.7-2.3-.9.4-2.3.4-3.2.1H9.5l-.5 2.5Z"
            fill="#fff"
            opacity="0.92"
          />
        </svg>
      );

    case 'helm':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round">
            <circle cx="24" cy="25" r="9.5" />
            <circle cx="24" cy="25" r="2.4" fill="#fff" stroke="none" />
            <path d="M24 11v4.5M24 34.5v4.5M10.5 25H15M33 25h4.5M14.5 15.5l3.2 3.2M30.3 31.3l3.2 3.2M33.5 15.5l-3.2 3.2M17.7 31.3l-3.2 3.2" />
          </g>
        </svg>
      );

    case 'helm-advanced':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g
            stroke="#fff"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            transform="translate(2.4, 2.4) scale(0.9)"
          >
            <circle cx="24" cy="25" r="9.5" />
            <circle cx="24" cy="25" r="2.4" fill="#fff" stroke="none" />
            <path d="M24 11v4.5M24 34.5v4.5M10.5 25H15M33 25h4.5M14.5 15.5l3.2 3.2M30.3 31.3l3.2 3.2M33.5 15.5l-3.2 3.2M17.7 31.3l-3.2 3.2" />
          </g>
          <GearBadge accent={accent} />
        </svg>
      );

    case 'bot':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="13" y="17" width="22" height="16" rx="4" />
            <path d="M24 17v-4M18 10l3 3M30 10l-3 3" />
            <circle cx="19.5" cy="24" r="1.4" fill="#fff" stroke="none" />
            <circle cx="28.5" cy="24" r="1.4" fill="#fff" stroke="none" />
            <path d="M20 29h8" />
            <path d="M13 23h-3v6h3M35 23h3v6h-3" />
          </g>
        </svg>
      );

    case 'python':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill="#3776ab" />
          <path
            d="M23.5 12c-4 0-6.5 1.7-6.5 5v3h10v1.5h-13c-3 0-5 2.2-5 6s2 6.5 5 6.5h2.5V30c0-3.3 2.5-5 6-5h6c3 0 5-2 5-5v-3c0-3-2.3-5-6-5h-4zm-2.5 2.5a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z"
            fill="#ffd43b"
          />
          <path
            d="M24.5 36c4 0 6.5-1.7 6.5-5v-3H21v-1.5h13c3 0 5-2.2 5-6s-2-6.5-5-6.5h-2.5V18c0 3.3-2.5 5-6 5h-6c-3 0-5 2-5 5v3c0 3 2.3 5 6 5h4zm2.5-2.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"
            fill="#ffffff"
          />
        </svg>
      );

    case 'python-advanced':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill="#3776ab" />
          <g transform="translate(3, 3) scale(0.85)">
            <path
              d="M23.5 12c-4 0-6.5 1.7-6.5 5v3h10v1.5h-13c-3 0-5 2.2-5 6s2 6.5 5 6.5h2.5V30c0-3.3 2.5-5 6-5h6c3 0 5-2 5-5v-3c0-3-2.3-5-6-5h-4zm-2.5 2.5a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z"
              fill="#ffd43b"
            />
            <path
              d="M24.5 36c4 0 6.5-1.7 6.5-5v-3H21v-1.5h13c3 0 5-2.2 5-6s-2-6.5-5-6.5h-2.5V18c0 3.3-2.5 5-6 5h-6c-3 0-5 2-5 5v3c0 3 2.3 5 6 5h4zm2.5-2.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"
              fill="#ffffff"
            />
          </g>
          <GearBadge accent={accent} />
        </svg>
      );

    case 'git':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="16" cy="14" r="3" />
            <circle cx="16" cy="34" r="3" />
            <circle cx="34" cy="20" r="3" />
            <path d="M16 17v14" />
            <path d="M19 20c0 6 12 6 12-3" />
          </g>
        </svg>
      );

    case 'linux':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="#1a1a1a">
            <ellipse cx="24" cy="30" rx="11" ry="9" />
            <ellipse cx="24" cy="18" rx="7" ry="7" />
            <circle cx="21" cy="17" r="1.4" fill="#fff" />
            <circle cx="27" cy="17" r="1.4" fill="#fff" />
            <circle cx="21.4" cy="17.3" r="0.6" fill="#1a1a1a" />
            <circle cx="27.4" cy="17.3" r="0.6" fill="#1a1a1a" />
            <ellipse cx="24" cy="20.5" rx="1.6" ry="1.2" fill="#f5a623" />
            <path d="M17 37 L14 42 L19 40 Z" />
            <path d="M31 37 L34 42 L29 40 Z" />
          </g>
        </svg>
      );

    case 'network':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <circle cx="24" cy="12" r="3.5" fill="#fff" />
            <circle cx="12" cy="34" r="3.5" fill="#fff" />
            <circle cx="36" cy="34" r="3.5" fill="#fff" />
            <circle cx="24" cy="24" r="2.5" fill="#fff" />
            <path d="M24 15.5v5.5M22 26l-8 6M26 26l8 6" />
          </g>
        </svg>
      );

    case 'cicd':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="14" cy="12" r="3" />
            <circle cx="14" cy="36" r="3" />
            <circle cx="34" cy="24" r="3" />
            <path d="M14 15v18" />
            <path d="M17 12h10a4 4 0 0 1 4 4v5" />
            <path d="M17 36h10a4 4 0 0 0 4-4v-5" />
            <path d="M31 19l3 2-3 2M31 29l3-2-3-2" />
          </g>
        </svg>
      );

    case 'sql-advanced':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g
            stroke="#fff"
            strokeWidth="2.4"
            fill="none"
            strokeLinejoin="round"
            transform="translate(2.4, 2.4) scale(0.9)"
          >
            <ellipse cx="24" cy="14" rx="9" ry="3.5" />
            <path d="M15 14v20c0 1.93 4.03 3.5 9 3.5s9-1.57 9-3.5V14" />
            <path d="M15 24c0 1.93 4.03 3.5 9 3.5s9-1.57 9-3.5" />
          </g>
          <GearBadge accent={accent} />
        </svg>
      );

    case 'gitops':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g
            stroke="#fff"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* sync-цикл: две дуги со стрелками */}
            <path d="M13 24a11 11 0 0 1 17.5-8.8" />
            <path d="M35 24a11 11 0 0 1-17.5 8.8" />
            <polyline points="33.5 12.5 33.5 17 29 17" />
            <polyline points="14.5 35.5 14.5 31 19 31" />
            {/* git-коммит в центре: точка + линия */}
            <circle cx="24" cy="24" r="2.2" fill="#fff" stroke="none" />
          </g>
        </svg>
      );

    case 'sql':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.4" fill="none" strokeLinejoin="round">
            <ellipse cx="24" cy="14" rx="9" ry="3.5" />
            <path d="M15 14v20c0 1.93 4.03 3.5 9 3.5s9-1.57 9-3.5V14" />
            <path d="M15 24c0 1.93 4.03 3.5 9 3.5s9-1.57 9-3.5" />
          </g>
        </svg>
      );

    case 'design':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.4" fill="none" strokeLinejoin="round">
            <rect x="11" y="11" width="12" height="12" rx="2" />
            <rect x="25" y="11" width="12" height="12" rx="2" />
            <rect x="11" y="25" width="12" height="12" rx="2" />
            <rect x="25" y="25" width="12" height="12" rx="2" />
            <path d="M23 17h2M23 31h2M17 23v2M31 23v2" />
          </g>
        </svg>
      );

    case 'system-design':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g
            stroke="#fff"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(2.4, 2.4) scale(0.9)"
          >
            {/* Верхний узел (Load Balancer) */}
            <rect x="18" y="9" width="12" height="7" rx="2" />
            {/* Два средних узла (App Servers) */}
            <rect x="9" y="21" width="11" height="7" rx="2" />
            <rect x="28" y="21" width="11" height="7" rx="2" />
            {/* Нижний узел (Storage / Shards) */}
            <ellipse cx="24" cy="36" rx="8" ry="3" />
            {/* Связи */}
            <path d="M24 16v3M24 19l-9.5 2M24 19l9.5 2M14.5 28l6 5.5M33.5 28l-6 5.5" />
          </g>
          <GearBadge accent={accent} />
        </svg>
      );

    case 'qa-automation':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <path
            d="M19 13h10M21 13v8.2l-6.1 10.3A3.4 3.4 0 0 0 17.9 37h12.2a3.4 3.4 0 0 0 3-5.5L27 21.2V13"
            fill="none"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18.5 27.5h11" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
          <GearBadge accent={accent} />
        </svg>
      );

    case 'qa-senior':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <path
            d="M19 13h10M21 13v8.2l-6.1 10.3A3.4 3.4 0 0 0 17.9 37h12.2a3.4 3.4 0 0 0 3-5.5L27 21.2V13"
            fill="none"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18.5 27.5h11" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
          <StarBadge accent={accent} />
        </svg>
      );

    case 'terraform':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g transform="translate(6 6) scale(1.5)" fill="#fff">
            <path d="M21 5.4V11.8L15.4 15V8.7L21 5.4M14.8 8.7V15L9.2 11.8V5.4L14.8 8.7M14.8 15.7V22.1L9.2 18.9V12.5L14.8 15.7M8.6 5.1V11.5L3 8.3V1.9L8.6 5.1Z" />
          </g>
        </svg>
      );

    case 'ansible':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g transform="translate(6 6) scale(1.5)" fill="#fff">
            <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2m0 2a8 8 0 0 1 8 8 8 8 0 0 1-8 8 8 8 0 0 1-8-8 8 8 0 0 1 8-8m0 2.5L7 17.5h2.5L12 12l2.5 5.5H17z" />
          </g>
        </svg>
      );
    case 'kafka':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g transform="translate(6 6) scale(1.5)" fill="#fff">
            <path d="M9.5 3.5A2.5 2.5 0 0 1 7 6a2.5 2.5 0 0 1-2.5-2.5A2.5 2.5 0 0 1 7 1a2.5 2.5 0 0 1 2.5 2.5m0 17A2.5 2.5 0 0 1 7 23a2.5 2.5 0 0 1-2.5-2.5A2.5 2.5 0 0 1 7 18a2.5 2.5 0 0 1 2.5 2.5M22 12a2.5 2.5 0 0 1-2.5 2.5A2.5 2.5 0 0 1 17 12a2.5 2.5 0 0 1 2.5-2.5A2.5 2.5 0 0 1 22 12M10 12a3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3 3 3 0 0 1 3 3Z" />
          </g>
        </svg>
      );
    case 'cs':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Монитор */}
            <rect x="10" y="12" width="28" height="18" rx="2" />
            {/* Подставка */}
            <path d="M20 30v4h-4M28 30v4h4" />
            <path d="M14 34h20" />
            {/* Символы < / > (Computer Science) */}
            <path d="M18 17l-3 4 3 4" />
            <path d="M30 17l3 4-3 4" />
            <path d="M26 15l-4 12" />
          </g>
        </svg>
      );

    case 'observability':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g
            stroke="#fff"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(2.4, 2.4) scale(0.9)"
          >
            {/* Пульс / метрики */}
            <path d="M9 26h6l3-8 6 14 4-10h10" />
            <circle cx="35" cy="14" r="3" />
          </g>
          <GearBadge accent={accent} />
        </svg>
      );

    case 'ai':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <circle cx="24" cy="14" r="3.5" fill="#fff" />
            <circle cx="14" cy="28" r="3.5" fill="#fff" />
            <circle cx="34" cy="28" r="3.5" fill="#fff" />
            <circle cx="24" cy="36" r="3.5" fill="#fff" />
            <path d="M24 17.5v5.5M22 31l-5 3.5M26 31l5 3.5" />
          </g>
        </svg>
      );

    case 'proxy':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="20" width="10" height="8" rx="2" />
            <rect x="29" y="10" width="10" height="8" rx="2" />
            <rect x="29" y="30" width="10" height="8" rx="2" />
            <path d="M19 24h5" />
            <path d="M24 14v20" />
            <path d="M24 14h5" />
            <path d="M24 34h5" />
          </g>
        </svg>
      );

    case 'fastapi':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          {/* Молния — скорость и async */}
          <path
            d="M27 8 14 27h7.5L21 40l13-19h-7.5z"
            fill="#fff"
          />
          <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.75">
            <path d="M11 14h5M9 20h5M11 26h4" />
          </g>
        </svg>
      );

    case 'redis':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          {/* Стопка «данных» */}
          <g fill="#fff">
            <ellipse cx="24" cy="13" rx="11" ry="4" />
            <path d="M13 13v5c0 2.2 4.9 4 11 4s11-1.8 11-4v-5c0 2.2-4.9 4-11 4s-11-1.8-11-4z" opacity="0.85" />
            <path d="M13 21v5c0 2.2 4.9 4 11 4s11-1.8 11-4v-5c0 2.2-4.9 4-11 4s-11-1.8-11-4z" opacity="0.7" />
            <path d="M13 29v5c0 2.2 4.9 4 11 4s11-1.8 11-4v-5c0 2.2-4.9 4-11 4s-11-1.8-11-4z" opacity="0.55" />
          </g>
        </svg>
      );

    case 'api':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g
            stroke="#fff"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Фигурные скобки контракта */}
            <path d="M18 12c-3 0-3 5-4.5 6.5C12 20 10 21 10 24s2 4 3.5 5.5C15 31 15 36 18 36" />
            <path d="M30 12c3 0 3 5 4.5 6.5C36 20 38 21 38 24s-2 4-3.5 5.5C33 31 33 36 30 36" />
            {/* Стрелки запроса/ответа */}
            <path d="M21 20h6M25 18l2 2-2 2" strokeWidth="2" />
            <path d="M27 28h-6M23 26l-2 2 2 2" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'sre':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Щит надёжности */}
            <path d="M24 8l11 4v8c0 7-4.6 12.6-11 16-6.4-3.4-11-9-11-16v-8z" />
            {/* Пульс */}
            <path d="M17 23h4l2-5 3 10 2-5h3" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'aws':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="#fff">
            {/* Облако */}
            <path d="M32 28H17a6 6 0 0 1-.8-11.9A8 8 0 0 1 32 18a5 5 0 0 1 0 10z" opacity="0.95" />
            {/* Стрелки вверх/вниз — вычисления и хранение */}
            <path d="M21 33l3 3 3-3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
          </g>
        </svg>
      );

    case 'go':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round">
            {/* G */}
            <path d="M24 14a10 10 0 1 0 0 20c5 0 8-3 9-7h-8" />
            {/* o */}
            <circle cx="34" cy="17" r="3.2" fill="#fff" stroke="none" />
          </g>
        </svg>
      );

    case 'broker':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Очередь сообщений */}
            <rect x="10" y="18" width="8" height="12" rx="2" />
            <rect x="20" y="18" width="8" height="12" rx="2" />
            <rect x="30" y="18" width="8" height="12" rx="2" />
            <path d="M14 18v-5M24 18v-5M34 18v-5" />
            <path d="M14 30v5M24 30v5M34 30v5" />
          </g>
        </svg>
      );

    case 'mongo':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="#fff">
            {/* Лист */}
            <path d="M24 9c7 6 10 12 10 18 0 7-4.5 12-10 12s-10-5-10-12c0-6 3-12 10-18z" opacity="0.95" />
            <path d="M24 12v25" stroke={accent} strokeWidth="1.8" />
          </g>
        </svg>
      );

    case 'algo':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round">
            {/* Дерево */}
            <circle cx="24" cy="13" r="4" />
            <circle cx="15" cy="30" r="4" />
            <circle cx="33" cy="30" r="4" />
            <path d="M22 16.5L17 26.5M26 16.5L31 26.5" />
            <path d="M15 34v3M33 34v3" />
          </g>
        </svg>
      );

    case 'html':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Угловые скобки разметки */}
            <path d="M18 15l-7 9 7 9" />
            <path d="M30 15l7 9-7 9" />
            <path d="M26 12l-4 24" />
          </g>
        </svg>
      );

    case 'react':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <circle cx="24" cy="24" r="3.4" fill={accent} />
          <g fill="none" stroke={accent} strokeWidth="2">
            <ellipse cx="24" cy="24" rx="18" ry="6.6" />
            <ellipse cx="24" cy="24" rx="18" ry="6.6" transform="rotate(60 24 24)" />
            <ellipse cx="24" cy="24" rx="18" ry="6.6" transform="rotate(120 24 24)" />
          </g>
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <path d="M15 34V14h3.6l14 20H29L15 14" fill="none" stroke="#fff" strokeWidth="2.6" />
          <path d="M31 14h3v20h-3z" fill="#fff" />
        </svg>
      );
    case 'performance':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <path d="M8 34a16 16 0 1 1 32 0" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M24 34l8-11" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="34" r="3" fill={accent} />
          <path d="M12 38h24" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case 'node':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <path d="M24 4l17 10v20L24 44 7 34V14z" fill={accent} />
          <path d="M16 31c2 2 5 2 7 0 2-2 5-2 7 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 16v9c0 2-2 2-4 1" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M30 18c-4-2-6 3-3 4l4 1c3 1 1 6-3 4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'testing':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <path d="M14 25l7 7 14-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'data':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <ellipse cx="24" cy="12" rx="14" ry="6" fill={accent} />
          <path d="M10 12v10c0 3.3 6.3 6 14 6s14-2.7 14-6V12" fill={accent} opacity="0.85" />
          <path d="M10 22v10c0 3.3 6.3 6 14 6s14-2.7 14-6V22" fill={accent} opacity="0.6" />
          <ellipse cx="24" cy="12" rx="14" ry="6" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.7" />
        </svg>
      );
    case 'js':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="#fff">
            {/* JS-«монограмма» */}
            <path d="M12 21h6v11c0 3-1.6 4.5-4.5 4.5-2 0-3.4-.7-4.3-2l2.7-1.7c.4.7.9 1.1 1.6 1.1.9 0 1.4-.5 1.4-1.7V21z" />
            <path d="M25 34.6c1.1 1.3 2.8 2 4.6 2 2.7 0 4.6-1.4 4.6-3.8 0-2.2-1.3-3.2-3.7-4.1l-1.1-.4c-1.3-.5-1.8-.9-1.8-1.7 0-.9.7-1.4 1.8-1.4 1.1 0 1.9.4 2.6 1.3l2.6-1.7c-1.1-1.6-2.8-2.4-5.1-2.4-2.9 0-5 1.7-5 4.2 0 2.4 1.4 3.4 3.7 4.2l1.1.4c1.4.5 1.9.9 1.9 1.8 0 1-.8 1.5-2.1 1.5-1.4 0-2.4-.6-3.2-1.7z" />
          </g>
        </svg>
      );

    case 'ts':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="#fff">
            {/* TS-«монограмма» */}
            <path d="M10 18h14v4h-5v14h-4V22h-5z" />
            <path d="M27 34.6c1.1 1.3 2.8 2 4.6 2 2.7 0 4.6-1.4 4.6-3.8 0-2.2-1.3-3.2-3.7-4.1l-1.1-.4c-1.3-.5-1.8-.9-1.8-1.7 0-.9.7-1.4 1.8-1.4 1.1 0 1.9.4 2.6 1.3l2.6-1.7c-1.1-1.6-2.8-2.4-5.1-2.4-2.9 0-5 1.7-5 4.2 0 2.4 1.4 3.4 3.7 4.2l1.1.4c1.4.5 1.9.9 1.9 1.8 0 1-.8 1.5-2.1 1.5-1.4 0-2.4-.6-3.2-1.7z" />
          </g>
        </svg>
      );

    case 'capstone':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Флаг финиша */}
            <path d="M14 12v24" />
            <path d="M14 13h17l-3 5 3 5H14" fill="#fff" fillOpacity="0.95" />
            <path d="M11 38h8" />
          </g>
        </svg>
      );

    case 'csharp':
      return (
        <svg viewBox="0 0 48 48" className={cls} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill={accent} />
          <g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
            {/* C */}
            <path d="M27 15a9 9 0 1 0 0 18" />
            {/* # */}
            <path d="M31 12v24M37 12v24" strokeWidth="2" />
            <path d="M28 19h12M28 29h12" strokeWidth="2" />
          </g>
        </svg>
      );
  }
}
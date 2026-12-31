import {
  FlaskConical, Container, Orbit, Bot, Code2, GitBranch, Terminal, Network,
  Workflow, Database, Palette, Boxes, ShieldCheck, Settings2, RadioTower,
  BrainCircuit, Gauge, Cloud, Route, Server, Layers3, Braces, FileCode2,
  Atom, Activity, Zap, Globe2, Waypoints, CloudCog,
  GitFork, Binary, FileText, Monitor, TestTube2, ChartNoAxesCombined,
  Rocket, Cpu, Coffee, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Course } from '@/data';

const courseGlyphs: Record<Course['icon'], LucideIcon> = {
  flask: FlaskConical,
  docker: Container,
  helm: Orbit,
  'helm-advanced': Orbit,
  bot: Bot,
  python: Code2,
  'python-advanced': Code2,
  git: GitBranch,
  linux: Terminal,
  network: Network,
  cicd: Workflow,
  gitops: GitFork,
  terraform: Boxes,
  ansible: Settings2,
  kafka: RadioTower,
  sql: Database,
  'sql-advanced': Database,
  design: Palette,
  'system-design': Layers3,
  'qa-automation': ShieldCheck,
  'qa-senior': TestTube2,
  cs: Binary,
  observability: Activity,
  ai: BrainCircuit,
  proxy: Waypoints,
  fastapi: Zap,
  redis: Gauge,
  api: Braces,
  sre: CloudCog,
  aws: Cloud,
  cloud: Cloud,
  go: Route,
  broker: RadioTower,
  mongo: Database,
  algo: Workflow,
  html: Globe2,
  js: FileCode2,
  ts: FileCode2,
  react: Atom,
  nextjs: Monitor,
  performance: ChartNoAxesCombined,
  node: Server,
  testing: TestTube2,
  data: ChartNoAxesCombined,
  capstone: Rocket,
  csharp: Cpu,
  java: Coffee,
  security: ShieldCheck,
};

const advancedIcons = new Set<Course['icon']>(['helm-advanced', 'python-advanced', 'sql-advanced', 'qa-senior']);

/** A consistent, original violet-glass SVG treatment for every course category. */
export function CourseIcon({
  icon,
  accent,
  className,
}: {
  icon: Course['icon'];
  accent: string;
  className?: string;
}) {
  const Glyph = courseGlyphs[icon] ?? FileText;
  return (
    <span
      className={cn('relative inline-grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/15 shadow-lg', className)}
      style={{
        background: `linear-gradient(145deg, color-mix(in srgb, ${accent} 88%, #fff 12%), color-mix(in srgb, ${accent} 62%, #080b16 38%))`,
        boxShadow: `0 8px 24px color-mix(in srgb, ${accent} 24%, transparent), inset 0 1px 0 rgb(255 255 255 / .22)`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" focusable="false">
        <path d="M0 0h64v30C45 22 24 28 0 46Z" fill="#fff" fillOpacity=".12" />
        <circle cx="52" cy="12" r="18" fill="#fff" opacity=".055" />
        <path d="M8 54 54 8" stroke="#fff" strokeOpacity=".08" strokeWidth="1" />
      </svg>
      <Glyph className="relative z-10 h-[52%] w-[52%] text-white drop-shadow-[0_2px_5px_rgba(0,0,0,.28)]" strokeWidth={1.8} />
      {advancedIcons.has(icon) && (
        <span className="absolute bottom-1 right-1 z-20 grid h-4 w-4 place-items-center rounded-full border border-white/50 bg-slate-950/75 text-[9px] font-black text-violet-200">+</span>
      )}
    </span>
  );
}

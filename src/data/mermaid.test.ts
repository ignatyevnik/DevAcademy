import { describe, expect, it } from 'vitest';
import mermaid from 'mermaid';
import { courses } from './index';

describe('mermaid blocks', () => {
  it('парсятся все диаграммы курсов', async () => {
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });
    const failures: string[] = [];
    for (const course of courses) {
      for (const module of course.modules) {
        for (const lesson of module.lessons) {
          for (const step of lesson.steps) {
            if (step.type !== 'theory') continue;
            for (const block of step.blocks) {
              if (block.type !== 'mermaid') continue;
              try {
                await mermaid.parse(block.code);
              } catch (error) {
                failures.push(`${course.slug}/${lesson.id}/${step.id}: ${(error as Error).message}`);
              }
            }
          }
        }
      }
    }
    expect(failures).toEqual([]);
  }, 120_000);
});

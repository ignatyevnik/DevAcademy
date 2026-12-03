import { describe, it, expect } from 'vitest';
import { splitHighlightParts } from './highlight';

describe('splitHighlightParts', () => {
  it('пустой запрос даёт один сегмент без подсветки', () => {
    expect(splitHighlightParts('Docker и Kubernetes', '')).toEqual([
      { text: 'Docker и Kubernetes', hit: false },
    ]);
    expect(splitHighlightParts('Docker', '   ')).toEqual([
      { text: 'Docker', hit: false },
    ]);
  });

  it('находит несколько вхождений подряд', () => {
    expect(splitHighlightParts('abcabc', 'abc')).toEqual([
      { text: 'abc', hit: true },
      { text: 'abc', hit: true },
    ]);

    expect(splitHighlightParts('foo и foo', 'foo')).toEqual([
      { text: 'foo', hit: true },
      { text: ' и ', hit: false },
      { text: 'foo', hit: true },
    ]);
  });

  it('не создаёт перекрывающихся сегментов', () => {
    expect(splitHighlightParts('aaa', 'aa')).toEqual([
      { text: 'aa', hit: true },
      { text: 'a', hit: false },
    ]);
  });

  it('подсвечивает без учёта регистра', () => {
    expect(splitHighlightParts('Docker и docker', 'DOCKER')).toEqual([
      { text: 'Docker', hit: true },
      { text: ' и ', hit: false },
      { text: 'docker', hit: true },
    ]);
  });

  it('экранирует спецсимволы регулярных выражений', () => {
    expect(splitHighlightParts('a.b a+b', 'a.')).toEqual([
      { text: 'a.', hit: true },
      { text: 'b a+b', hit: false },
    ]);
    expect(splitHighlightParts('(test)', '(test)')).toEqual([
      { text: '(test)', hit: true },
    ]);
    expect(splitHighlightParts('цена $5', '$5')).toEqual([
      { text: 'цена ', hit: false },
      { text: '$5', hit: true },
    ]);
  });

  it('не режет Unicode (в том числе эмодзи)', () => {
    expect(splitHighlightParts('Привет 👋 мир', '👋')).toEqual([
      { text: 'Привет ', hit: false },
      { text: '👋', hit: true },
      { text: ' мир', hit: false },
    ]);
    expect(splitHighlightParts('😀😀', '😀')).toEqual([
      { text: '😀', hit: true },
      { text: '😀', hit: true },
    ]);
  });

  it('возвращает исходный текст, если совпадений нет', () => {
    expect(splitHighlightParts('Docker', 'Kubernetes')).toEqual([
      { text: 'Docker', hit: false },
    ]);
  });

  it('корректно обрабатывает пустой текст', () => {
    expect(splitHighlightParts('', 'docker')).toEqual([
      { text: '', hit: false },
    ]);
  });
});

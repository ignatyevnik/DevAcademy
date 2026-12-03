import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './auth-db';

describe('локальные пароли', () => {
  it('хеширует пароль с солью и проверяет его', async () => {
    const { hash, salt } = await hashPassword('secret123');
    expect(hash).not.toContain('secret123');
    expect(salt.length).toBeGreaterThan(0);
    await expect(verifyPassword('secret123', hash, salt)).resolves.toBe(true);
    await expect(verifyPassword('secret124', hash, salt)).resolves.toBe(false);
  });

  it('одинаковые пароли дают разные хеши из-за соли', async () => {
    const a = await hashPassword('same-password');
    const b = await hashPassword('same-password');
    expect(a.hash).not.toBe(b.hash);
    expect(a.salt).not.toBe(b.salt);
  });
});

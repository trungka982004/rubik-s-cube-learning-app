import type { ExecutionContext } from '@nestjs/common';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

function createMockContext(user?: { id: string; role: 'USER' | 'ADMIN' }): ExecutionContext {
  return {
    getHandler: () => (() => undefined) as unknown,
    getClass: () => class {} as unknown,
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  let reflector: Reflector;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('allows access when no roles metadata is defined', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    const ctx = createMockContext({ id: 'u-1', role: 'USER' });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows access when user role matches required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['ADMIN']);
    const ctx = createMockContext({ id: 'admin-1', role: 'ADMIN' });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('throws ForbiddenException when USER accesses ADMIN-only route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['ADMIN']);
    const ctx = createMockContext({ id: 'user-1', role: 'USER' });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when request has no user', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['ADMIN']);
    const ctx = createMockContext(undefined);

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('allows USER to access USER-only learner route', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['USER']);
    const ctx = createMockContext({ id: 'user-1', role: 'USER' });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('blocks ADMIN on USER-only learner route with clear message', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['USER']);
    const ctx = createMockContext({ id: 'admin-1', role: 'ADMIN' });

    expect(() => guard.canActivate(ctx)).toThrow(
      new ForbiddenException('Admin accounts cannot perform learner actions')
    );
  });
});

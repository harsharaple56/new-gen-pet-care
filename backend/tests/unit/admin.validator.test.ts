import {
  adminLoginSchema,
  createNotificationSchema,
  listPetsQuerySchema,
  paginationQuerySchema,
  updateReportNoteSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from '../../src/validators/admin.validator';

describe('admin validators', () => {
  it('coerces pagination defaults', () => {
    const parsed = paginationQuerySchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(20);
  });

  it('caps limit at 100', () => {
    expect(paginationQuerySchema.safeParse({ limit: 500 }).success).toBe(false);
  });

  it('validates admin login', () => {
    expect(adminLoginSchema.safeParse({ email: 'a@b.dev', password: 'x' }).success).toBe(true);
    expect(adminLoginSchema.safeParse({ email: 'bad', password: 'x' }).success).toBe(false);
  });

  it('restricts user role to known values', () => {
    expect(updateUserRoleSchema.safeParse({ role: 'ADMIN' }).success).toBe(true);
    expect(updateUserRoleSchema.safeParse({ role: 'ROOT' }).success).toBe(false);
  });

  it('requires boolean isActive', () => {
    expect(updateUserStatusSchema.safeParse({ isActive: true }).success).toBe(true);
    expect(updateUserStatusSchema.safeParse({ isActive: 'yes' }).success).toBe(false);
  });

  it('accepts a pet status filter', () => {
    expect(listPetsQuerySchema.safeParse({ status: 'REJECTED' }).success).toBe(true);
    expect(listPetsQuerySchema.safeParse({ status: 'UNKNOWN_X' }).success).toBe(false);
  });

  it('requires role target for ROLE notification', () => {
    expect(createNotificationSchema.safeParse({ title: 'x', targetType: 'ROLE' }).success).toBe(false);
    expect(createNotificationSchema.safeParse({ title: 'x', targetType: 'ROLE', targetRole: 'USER' }).success).toBe(true);
    expect(createNotificationSchema.safeParse({ title: 'x', targetType: 'ALL' }).success).toBe(true);
  });

  it('limits admin note length', () => {
    expect(updateReportNoteSchema.safeParse({ adminNote: 'ok' }).success).toBe(true);
    expect(updateReportNoteSchema.safeParse({ adminNote: 'x'.repeat(2001) }).success).toBe(false);
  });
});

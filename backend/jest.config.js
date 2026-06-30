/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  clearMocks: true,
  collectCoverageFrom: [
    'src/services/admin.service.ts',
    'src/controllers/admin.controller.ts',
    'src/middlewares/requireAdmin.ts',
    'src/validators/admin.validator.ts',
    'src/routes/admin.routes.ts',
  ],
  coverageThreshold: {
    global: { statements: 80, branches: 60, functions: 80, lines: 80 },
  },
};


export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/lib/functions/proxy/__tests__'],
  testMatch: ['**/*.test.js'],
  collectCoverage: true,
  verbose: true,
  maxWorkers: 1,
};

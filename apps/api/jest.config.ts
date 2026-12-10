import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',
  extensionsToTreatAsEsm: ['.ts'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { useESM: true }],
  },
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.spec.ts', '<rootDir>/src/**/*.spec.ts'],
  collectCoverageFrom: [
    '<rootDir>/src/modules/payments/domain/**/*.ts',
    '<rootDir>/src/modules/payments/application/**/*.ts',
    '<rootDir>/src/modules/payments/adapters/out/persistence/*.orm-entity.ts',
    '<rootDir>/src/modules/payments/adapters/out/persistence/*.mapper.ts',
    '<rootDir>/src/modules/payments/adapters/out/wompi/*.ts',
    '!<rootDir>/src/modules/payments/domain/__tests__/**',
    '!<rootDir>/src/modules/payments/application/__tests__/**',
    '!<rootDir>/src/modules/payments/adapters/out/wompi/__tests__/**',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

export default config;

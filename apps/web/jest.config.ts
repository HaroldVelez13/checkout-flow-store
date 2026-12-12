/** @type {import('@jest/types').Config.InitialOptions} */
export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.ts', '<rootDir>/src/**/__tests__/**/*.test.tsx', '<rootDir>/src/**/__e2e__/**/*.spec.tsx', '<rootDir>/src/**/*.test.ts', '<rootDir>/src/**/*.test.tsx'],
  transform: {
    '^.+\\.[tj]sx?$': ['babel-jest', { presets: [['@babel/preset-env', { targets: { node: 'current' } }], '@babel/preset-react', '@babel/preset-typescript'] }],
  },
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '\\.svg$': 'identity-obj-proxy',
    '\\.png$': 'identity-obj-proxy',
    '^@/(.*)\\.tsx$': '<rootDir>/src/$1.tsx',
    '^@/(.*)\\.js$': ['<rootDir>/src/$1.ts', '<rootDir>/src/$1.tsx'],
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  collectCoverageFrom: [
    '<rootDir>/src/utils/*.ts',
    '<rootDir>/src/slices/*.ts',
    '<rootDir>/src/shared/lib/utils.ts',
    '<rootDir>/src/shared/lib/queryClient.ts',
    '<rootDir>/src/shared/ui/Button.tsx',
    '<rootDir>/src/shared/ui/Icon.tsx',
    '<rootDir>/src/shared/ui/Dialog.tsx',
    '<rootDir>/src/shared/ui/Layout.tsx',
    '!<rootDir>/src/**/__tests__/**',
    '!<rootDir>/src/app/**',
    '!<rootDir>/src/features/**',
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

/** @type {import('@jest/types').Config.InitialOptions} */
export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.ts', '<rootDir>/src/**/*.test.ts'],
  transform: {
    '^.+\\.[tj]sx?$': ['babel-jest', { presets: [['@babel/preset-env', { targets: { node: 'current' } }], '@babel/preset-react', '@babel/preset-typescript'] }],
  },
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '\\.svg$': 'identity-obj-proxy',
    '\\.png$': 'identity-obj-proxy',
    '^@/(.*)\\.js$': '<rootDir>/src/$1.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  collectCoverageFrom: [
    '<rootDir>/src/utils/*.ts',
    '<rootDir>/src/slices/*.ts',
    '<rootDir>/src/shared/lib/utils.ts',
    '<rootDir>/src/shared/lib/queryClient.ts',
    '!<rootDir>/src/**/__tests__/**',
    '!<rootDir>/src/app/**',
    '!<rootDir>/src/features/**',
    '!<rootDir>/src/shared/ui/**',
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

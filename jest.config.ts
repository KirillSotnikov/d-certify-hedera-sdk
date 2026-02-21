import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  transform: {
    '\\.[jt]sx?$': 'babel-jest',
  },
  projects: [
    {
      displayName: 'Unit',
      moduleFileExtensions: ['js', 'json', 'ts'],
      testRegex: '.*\\.spec\\.ts$',
      transform: { '^.+\\.(t|j)s$': 'ts-jest' },
      testEnvironment: 'node',
      rootDir: './src',
    },
    {
      displayName: 'Unit Lib',
      moduleFileExtensions: ['js', 'json', 'ts'],
      testRegex: '.*\\.spec\\.ts$',
      transform: { '^.+\\.(t|j)s$': 'ts-jest' },
      testEnvironment: 'node',
      rootDir: './lib',
    },
  ],
};
export default config;

module.exports = {
  testEnvironment: 'node',
  verbose: true,
  collectCoverage: true,
  coverageDirectory: 'coverage',
  testTimeout: 30000, // 30 segundos para tests de integración
  
  // Enfocarnos solo en código de negocio y repositories
  collectCoverageFrom: [
    'src/core/**/*.js',
    'src/infrastructure/repositories/**/*.js',
    'src/adapters/controllers/**/*.js',
    '!src/**/*.test.js',
    '!src/**/index.js'
  ],
  
  // Excluir archivos irrelevantes del coverage
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/tests/',
    'src/index.js',
    'src/adapters/routes/',
    'src/adapters/middlewares/',
    'src/infrastructure/database/',
    'src/infrastructure/models/'
  ],
  
  // Separar tests unitarios de integración
  projects: [
    {
      displayName: 'unit',
      testMatch: ['**/tests/unit/**/*.test.js'],
      testTimeout: 10000 // 10 segundos para tests unitarios
    },
    {
      displayName: 'integration',
      testMatch: ['**/tests/integration/**/*.test.js'],
      testTimeout: 30000 // 30 segundos para tests de integración
    }
  ]
};

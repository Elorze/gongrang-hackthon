const base = require('./jest.config');
module.exports = {
  ...base,
  setupFilesAfterEnv: [...base.setupFilesAfterEnv, '<rootDir>/__tests__/utils/capabilitiesIsolation.js'],
};

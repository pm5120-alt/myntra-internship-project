const fs = require('node:fs');
const path = require('node:path');

module.exports = ({ config }) => {
  const file = process.env.GOOGLE_SERVICES_JSON || './google-services.json';
  const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
  if (fs.existsSync(path.resolve(__dirname, file))) {
    config.android = { ...config.android, googleServicesFile: file };
  }
  if (projectId) {
    config.extra = { ...config.extra, eas: { projectId } };
  }
  return config;
};

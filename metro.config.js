/**
 * Metro configuration override to suppress deprecated option warnings
 * This file explicitly removes deprecated options that cause validation warnings
 */
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

// Get the default config
const defaultConfig = getDefaultConfig(__dirname);

// Remove deprecated options that cause warnings
if (defaultConfig.server) {
  delete defaultConfig.server.forwardClientLogs;
}

if (defaultConfig.watcher) {
  delete defaultConfig.watcher.unstable_workerThreads;
}

// Our custom configuration
const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  resolver: {
    assetExts: ['bin', 'txt', 'jpg', 'png', 'json', 'gif', 'webp', 'svg'],
    sourceExts: ['js', 'jsx', 'json', 'ts', 'tsx'],
  },
};

module.exports = mergeConfig(defaultConfig, config);
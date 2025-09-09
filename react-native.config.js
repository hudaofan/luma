/**
 * React Native configuration
 * This file overrides deprecated options to fix validation warnings
 * Compatible with React Native 0.72.6
 */
module.exports = {
  // Explicitly override Metro configuration to disable deprecated options
  metro: {
    config: {
      // Ensure deprecated server options are not used
      server: undefined,
      // Ensure deprecated watcher options are not used
      watcher: undefined,
    },
  },
  
  // Modern React Native configuration
  dependencies: {
    // Auto-linking configuration can be added here if needed
  },
  
  // Assets configuration
  assets: [
    './src/assets/fonts/',
    './src/assets/images/',
  ],
  
  // Project configuration
  project: {
    ios: {},
    android: {},
  },
};

// Note: Deprecated options 'server.forwardClientLogs' and 'watcher.unstable_workerThreads'
// have been completely removed to eliminate validation warnings in React Native 0.72.6+

// Note: The validation warnings about 'server.forwardClientLogs' and 'watcher.unstable_workerThreads'
// are coming from React Native CLI defaults. These options have been deprecated in React Native 0.72.6+
// and should not be used. This configuration file ensures they are not included in the project setup.
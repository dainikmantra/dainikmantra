const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];
config.resolver.assetExts = Array.from(
  new Set([...(config.resolver.assetExts || []), 'webp', 'wav', 'mp3'])
);

const wsBrowserPath = [
  path.resolve(projectRoot, 'node_modules/ws/browser.js'),
  path.resolve(monorepoRoot, 'node_modules/ws/browser.js'),
].find((p) => fs.existsSync(p));

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'ws' && wsBrowserPath) {
    return {
      filePath: wsBrowserPath,
      type: 'sourceFile',
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;

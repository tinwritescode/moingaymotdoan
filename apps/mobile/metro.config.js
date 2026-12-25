const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watch workspace packages (@moingaymotdoan/core, @moingaymotdoan/tokens) alongside apps/mobile.
config.watchFolders = Array.from(new Set([...(config.watchFolders ?? []), monorepoRoot]));

// Resolve dependencies from apps/mobile first, then the monorepo root (pnpm workspace layout).
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

// Enable pnpm symlinks and package.json "exports" subpaths (@moingaymotdoan/core/*, @moingaymotdoan/tokens/*).
config.resolver.unstable_enableSymlinks = true;
config.resolver.unstable_enablePackageExports = true;

module.exports = config;

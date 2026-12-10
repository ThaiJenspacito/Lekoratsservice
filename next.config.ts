import type {NextConfig} from 'next';
import {PHASE_DEVELOPMENT_SERVER} from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const disableHmr = isDev && process.env.DISABLE_HMR === 'true';

  return {
    // Isolate dev server output from production builds (`next build` / `.next`)
    // so concurrent builds never delete or overwrite active dev manifests.
    distDir: isDev ? '.next-dev' : '.next',
    output: 'standalone',
    reactStrictMode: true,
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: false,
    },
    // Allow access to remote image placeholder.
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
          port: '',
          pathname: '/**', // This allows any path under the hostname
        },
      ],
    },
    transpilePackages: ['motion'],
    ...(disableHmr
      ? {
          webpack: (config) => {
            // HMR is disabled in AI Studio via DISABLE_HMR env var.
            // Do not modify—file watching is disabled to prevent flickering during agent edits.
            config.watchOptions = {
              ignored: /.*/,
            };
            return config;
          },
        }
      : {
          experimental: {
            parallelServerBuildTraces: true,
          },
          outputFileTracingExcludes: {
            '*': [
              'node_modules/@swc/core*/**',
              'node_modules/@esbuild/**',
              'node_modules/typescript/**',
              'node_modules/firebase-tools/**',
              'node_modules/@firebase/eslint-plugin-security-rules/**',
              'node_modules/eslint/**',
              'node_modules/eslint-config-next/**',
              'node_modules/three/**',
              'node_modules/@react-three/**',
              'node_modules/pglite-*/**',
              'node_modules/@electric-sql/**',
              'node_modules/@dimforge/**',
              'node_modules/re2/**',
              '.next-dev/**',
              '.playwright-cli/**',
            ],
          },
        }),
  };
}

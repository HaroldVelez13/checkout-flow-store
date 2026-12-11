import { readFileSync } from 'fs';
import { describe, it, expect } from '@jest/globals';

const config = readFileSync('./vite.config.ts', 'utf-8');

describe('vite.config hot reload', () => {
  it('server.host is 0.0.0.0', () => {
    expect(config).toContain("host: '0.0.0.0'");
  });

  it('server.port is 5173', () => {
    expect(config).toContain('port: 5173');
  });

  it('server.strictPort is true', () => {
    expect(config).toContain('strictPort: true');
  });

  it('server.watch.usePolling is true with interval 100', () => {
    expect(config).toContain('usePolling: true');
    expect(config).toContain('interval: 100');
  });

  it('server.hmr.clientPort is 5173', () => {
    expect(config).toContain('clientPort: 5173');
  });
});

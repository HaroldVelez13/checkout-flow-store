import { readFileSync } from 'fs';
import path from 'path';
import { describe, it, expect } from '@jest/globals';

const compose = readFileSync(path.resolve(__dirname, '../../../../docker-compose.yml'), 'utf-8');

describe('docker-compose hot reload volumes', () => {
  it('web mounts ./apps/web into /app/apps/web', () => {
    expect(compose).toContain('- ./apps/web:/app/apps/web');
  });

  it('web has anonymous /app/apps/web/node_modules volume', () => {
    expect(compose).toContain('- /app/apps/web/node_modules');
  });

  it('api mounts ./apps/api into /app/apps/api', () => {
    expect(compose).toContain('- ./apps/api:/app/apps/api');
  });

  it('api has anonymous /app/apps/api/node_modules volume', () => {
    expect(compose).toContain('- /app/apps/api/node_modules');
  });

  it('db healthcheck is present', () => {
    expect(compose).toContain('pg_isready');
  });

  it('web depends_on api with service_healthy', () => {
    expect(compose).toContain('condition: service_healthy');
  });
});

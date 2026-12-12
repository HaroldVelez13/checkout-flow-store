/**
 * Environment variable validation.
 * Validates Wompi stagtest configuration per PDF Test tools page 5.
 * UAT_SANDBOX_URL=https://api-sandbox.co.uat.wompi.dev/v1
 *
 * Implements Standard Schema v1 for NestJS ConfigModule validationSchema.
 */

type EnvConfig = Record<string, string | undefined>;

const requiredStagtestKeys: Record<string, string> = {
  WOMPI_PUBLIC_KEY: 'pub_stagtest',
  WOMPI_PRIVATE_KEY: 'prv_stagtest',
  WOMPI_INTEGRITY_SECRET: 'stagtest_integrity',
  WOMPI_EVENTS_SECRET: 'stagtest_events',
};

const requiredUrls: Record<string, string> = {
  WOMPI_BASE_URL: 'https://api-sandbox.co.uat.wompi.dev/v1',
};

const validEnvs = ['sandbox', 'test', 'stagtest', 'production'];

type StandardResult<Output> =
  | { issues?: undefined; value: Output }
  | { issues: Array<{ path: Array<string | number>; message: string }>; value?: Output };

export const envValidationSchema = {
  /** Standard Schema v1 marker */
  '~standard': {
    version: 1 as const,
    vendor: 'checkout-flow-store',
    id: 'env-validation',
    validate: (input: unknown): StandardResult<EnvConfig> => {
      const env = input as EnvConfig;
      const value: Record<string, string | undefined> = { ...env };
      const issues: Array<{ path: Array<string | number>; message: string }> = [];

      // Defaults
      value.PORT = value.PORT ?? '3000';
      value.API_URL = value.API_URL ?? 'http://localhost:3000/api';
      value.WOMPI_ENV = value.WOMPI_ENV ?? 'stagtest';
      value.WOMPI_BASE_URL = value.WOMPI_BASE_URL ?? requiredUrls.WOMPI_BASE_URL;

      // Required Wompi keys with expected prefixes
      for (const [key, prefix] of Object.entries(requiredStagtestKeys)) {
        const val = value[key];
        if (!val) {
          issues.push({ path: [key], message: `${key} is required` });
        } else if (!val.startsWith(prefix)) {
          issues.push({ path: [key], message: `${key} must start with ${prefix}` });
        }
      }

      // WOMPI_BASE_URL must be a valid URL
      const baseUrl = value.WOMPI_BASE_URL;
      if (!baseUrl) {
        issues.push({ path: ['WOMPI_BASE_URL'], message: 'WOMPI_BASE_URL is required' });
      } else {
        try {
          new URL(baseUrl as string);
        } catch {
          issues.push({ path: ['WOMPI_BASE_URL'], message: 'WOMPI_BASE_URL must be a valid URI' });
        }
        if ((baseUrl as string).includes('api-sandbox.wompi.co') &&
          !(baseUrl as string).includes('api-sandbox.co.uat.wompi.dev')) {
          issues.push({
            path: ['WOMPI_BASE_URL'],
            message: 'WOMPI_BASE_URL must not use invalid domain api-sandbox.wompi.co; use https://api-sandbox.co.uat.wompi.dev/v1',
          });
        }
      }

      // WOMPI_ENV must be valid
      if (value.WOMPI_ENV && !validEnvs.includes(value.WOMPI_ENV as string)) {
        issues.push({
          path: ['WOMPI_ENV'],
          message: `WOMPI_ENV must be one of ${validEnvs.join(', ')}`,
        });
      }

      // Required infrastructure vars
      for (const key of ['POSTGRES_DB', 'POSTGRES_USER', 'POSTGRES_PASSWORD', 'DATABASE_URL', 'VITE_API_URL']) {
        if (!value[key]) {
          issues.push({ path: [key], message: `${key} is required` });
        }
      }

      if (issues.length > 0) {
        return { issues, value };
      }
      return { value: value as EnvConfig };
    },
  },
};

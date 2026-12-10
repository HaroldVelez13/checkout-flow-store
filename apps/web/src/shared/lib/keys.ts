export const queryKeys = {
  products: {
    all: ['products'],
    byId: (id: string) => ['products', id],
  },
  transactions: {
    all: ['transactions'],
    byId: (id: string) => ['transactions', id],
    byReference: (reference: string) => ['transactions', 'reference', reference],
  },
  merchants: {
    acceptance: ['merchants', 'acceptance'],
  },
} as const;

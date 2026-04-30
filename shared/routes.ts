import { z } from 'zod';
import {
  insertUserSchema,
  insertProductSchema,
  insertOrderSchema,
  checkoutRequestSchema,
  insertBakerySchema,
  insertReviewSchema,
  insertMessageSchema,
  products,
  orders,
  users,
  orderItems,
  wishlists,
  bakeries,
  reviews,
  messages
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  bakeries: {
    list: {
      method: 'GET' as const,
      path: '/api/bakeries' as const,
      input: z.object({
        city: z.string().optional(),
        pincode: z.string().optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof bakeries.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/bakeries/:id' as const,
      responses: {
        200: z.custom<typeof bakeries.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    mine: {
      method: 'GET' as const,
      path: '/api/my-bakery' as const,
      responses: {
        200: z.custom<typeof bakeries.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/my-bakery' as const,
      input: insertBakerySchema.partial(),
      responses: {
        200: z.custom<typeof bakeries.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  products: {
    list: {
      method: 'GET' as const,
      path: '/api/products' as const,
      input: z.object({
        bakeryId: z.coerce.number().optional(),
        category: z.string().optional(),
        flavor: z.string().optional(),
        occasion: z.string().optional(),
        isEggless: z.string().optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof products.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/products/:id' as const,
      responses: {
        200: z.custom<typeof products.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    getBySlug: {
      method: 'GET' as const,
      path: '/api/products/slug/:slug' as const,
      responses: {
        200: z.custom<typeof products.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/products' as const,
      input: insertProductSchema,
      responses: {
        201: z.custom<typeof products.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/products/:id' as const,
      input: insertProductSchema.partial(),
      responses: {
        200: z.custom<typeof products.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    }
  },
  orders: {
    list: {
      method: 'GET' as const,
      path: '/api/orders' as const,
      responses: {
        200: z.array(z.any()), // Array of OrderWithItems
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/orders' as const,
      input: checkoutRequestSchema,
      responses: {
        201: z.any(), // OrderWithItems
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/orders/:id/status' as const,
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof orders.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    }
  },
  reviews: {
    list: {
      method: 'GET' as const,
      path: '/api/reviews' as const,
      input: z.object({ bakeryId: z.coerce.number() }),
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/reviews' as const,
      input: insertReviewSchema,
      responses: {
        201: z.custom<typeof reviews.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  chat: {
    list: {
      method: 'GET' as const,
      path: '/api/messages/:otherUserId' as const,
      responses: {
        200: z.array(z.custom<typeof messages.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    send: {
      method: 'POST' as const,
      path: '/api/messages' as const,
      input: insertMessageSchema,
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    }
  },
  wishlist: {
    list: {
      method: 'GET' as const,
      path: '/api/wishlist' as const,
      responses: {
        200: z.array(z.custom<typeof products.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    toggle: {
      method: 'POST' as const,
      path: '/api/wishlist/toggle' as const,
      input: z.object({ productId: z.number() }),
      responses: {
        200: z.object({ isWishlisted: z.boolean() }),
        401: errorSchemas.unauthorized,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

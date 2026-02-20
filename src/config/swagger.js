const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Gold Shop Backend API',
      version: '1.0.0',
      description: "Tilla sotish do'koni uchun backend API hujjati"
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Local server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Xatolik yuz berdi' }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            fullName: { type: 'string', example: 'Ali Valiyev' },
            email: { type: 'string', example: 'ali@example.com' },
            phone: { type: 'string', nullable: true, example: '+998901112233' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            createdAt: { type: 'string', example: '2026-02-16 10:00:00' }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
            }
          }
        },
        RegisterInput: {
          type: 'object',
          required: ['fullName', 'email', 'password'],
          properties: {
            fullName: { type: 'string', example: 'Ali Valiyev' },
            email: { type: 'string', example: 'ali@example.com' },
            phone: { type: 'string', example: '+998901112233' },
            password: { type: 'string', example: '12345678' }
          }
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', example: 'ali@example.com' },
            password: { type: 'string', example: '12345678' }
          }
        },
        RoleUpdateInput: {
          type: 'object',
          required: ['role'],
          properties: {
            role: { type: 'string', enum: ['user', 'admin'], example: 'admin' }
          }
        },
        Banner: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'Yangi aksiya' },
            imageUrl: { type: 'string', example: 'https://cdn.example.com/banner.jpg' },
            linkUrl: { type: 'string', nullable: true, example: '/products/1' },
            sortOrder: { type: 'integer', example: 0 },
            isActive: { type: 'integer', example: 1 },
            createdAt: { type: 'string', example: '2026-02-16 10:00:00' }
          }
        },
        BannerInput: {
          type: 'object',
          required: ['title', 'imageUrl'],
          properties: {
            title: { type: 'string', example: 'Yangi aksiya' },
            imageUrl: { type: 'string', example: 'https://cdn.example.com/banner.jpg' },
            linkUrl: { type: 'string', example: '/products/1' },
            sortOrder: { type: 'integer', example: 0 },
            isActive: { type: 'integer', example: 1 }
          }
        },
        GoldImageInput: {
          type: 'object',
          properties: {
            imageUrl: { type: 'string', example: 'https://cdn.example.com/gold-1.jpg' },
            sortOrder: { type: 'integer', example: 0 }
          }
        },
        GoldInput: {
          type: 'object',
          required: ['title', 'pricePerGram', 'weight'],
          properties: {
            title: { type: 'string', example: '24K uzuk' },
            description: { type: 'string', example: 'Yangi model uzuk' },
            pricePerGram: { type: 'number', example: 850000 },
            weight: { type: 'number', example: 6.5 },
            category: { type: 'string', example: 'ring' },
            stock: { type: 'integer', example: 12 },
            isActive: { type: 'integer', example: 1 },
            images: {
              type: 'array',
              items: {
                oneOf: [
                  { type: 'string', example: 'https://cdn.example.com/gold-1.jpg' },
                  { $ref: '#/components/schemas/GoldImageInput' }
                ]
              }
            }
          }
        },
        Gold: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: '24K uzuk' },
            description: { type: 'string', nullable: true, example: 'Yangi model uzuk' },
            pricePerGram: { type: 'number', example: 850000 },
            weight: { type: 'number', example: 6.5 },
            category: { type: 'string', nullable: true, example: 'ring' },
            stock: { type: 'integer', example: 12 },
            isActive: { type: 'integer', example: 1 },
            createdAt: { type: 'string', example: '2026-02-16 10:00:00' },
            updatedAt: { type: 'string', example: '2026-02-16 10:00:00' }
          }
        },
        CartAddInput: {
          type: 'object',
          required: ['goldId'],
          properties: {
            goldId: { type: 'integer', example: 1 },
            quantity: { type: 'integer', minimum: 1, example: 2 }
          }
        }
      }
    },
    tags: [
      { name: 'Auth' },
      { name: 'Users' },
      { name: 'Banners' },
      { name: 'Gold' },
      { name: 'Favorites' },
      { name: 'Cart' }
    ],
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: "User ro'yxatdan o'tadi",
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterInput' }
              }
            }
          },
          responses: {
            201: {
              description: 'User yaratildi',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' }
                }
              }
            },
            400: { description: 'Noto\'g\'ri input' },
            409: { description: 'Email band' }
          }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'User login qiladi',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginInput' }
              }
            }
          },
          responses: {
            200: {
              description: 'Muvaffaqiyatli login',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' }
                }
              }
            },
            400: { description: 'Noto\'g\'ri input' },
            401: { description: 'Login yoki parol xato' }
          }
        }
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Hozirgi userni olish',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'User ma\'lumoti',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      user: { $ref: '#/components/schemas/User' }
                    }
                  }
                }
              }
            },
            401: { description: 'Token kerak yoki token yaroqsiz' }
          }
        }
      },
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'Barcha userlar (admin)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Userlar ro\'yxati',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      users: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/User' }
                      }
                    }
                  }
                }
              }
            },
            401: { description: 'Token kerak' },
            403: { description: 'Faqat admin' }
          }
        }
      },
      '/api/users/{id}/role': {
        patch: {
          tags: ['Users'],
          summary: "User rolini o'zgartirish (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' }
            }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RoleUpdateInput' }
              }
            }
          },
          responses: {
            200: { description: 'Role yangilandi' },
            400: { description: 'Noto\'g\'ri role' },
            404: { description: 'User topilmadi' }
          }
        }
      },
      '/api/banners': {
        get: {
          tags: ['Banners'],
          summary: "Bannerlar ro'yxati",
          responses: {
            200: {
              description: 'Bannerlar',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      banners: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Banner' }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        post: {
          tags: ['Banners'],
          summary: "Banner qo'shish (admin)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BannerInput' }
              }
            }
          },
          responses: {
            201: { description: 'Banner yaratildi' },
            400: { description: 'title va imageUrl majburiy' },
            401: { description: 'Token kerak' },
            403: { description: 'Faqat admin' }
          }
        }
      },
      '/api/banners/{id}': {
        put: {
          tags: ['Banners'],
          summary: 'Banner update (admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' }
            }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BannerInput' }
              }
            }
          },
          responses: {
            200: { description: 'Banner yangilandi' },
            404: { description: 'Banner topilmadi' }
          }
        }
      },
      '/api/golds': {
        get: {
          tags: ['Gold'],
          summary: "Tilla e'lonlari (batafsil, filter va pagination bilan)",
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'minPrice', in: 'query', schema: { type: 'number' } },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
            { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['created_at', 'price_per_gram'] } },
            { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } }
          ],
          responses: {
            200: { description: 'Tilla ro\'yxati' }
          }
        },
        post: {
          tags: ['Gold'],
          summary: "Tilla qo'shish (admin)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/GoldInput' }
              }
            }
          },
          responses: {
            201: { description: 'Tilla yaratildi' },
            400: { description: 'title, pricePerGram, weight majburiy' },
            401: { description: 'Token kerak' },
            403: { description: 'Faqat admin' }
          }
        }
      },
      '/api/golds/{id}': {
        put: {
          tags: ['Gold'],
          summary: 'Tilla update (admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' }
            }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/GoldInput' }
              }
            }
          },
          responses: {
            200: { description: 'Tilla yangilandi' },
            404: { description: "Tilla e'lon topilmadi" }
          }
        },
        delete: {
          tags: ['Gold'],
          summary: 'Tilla delete (admin)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' }
            }
          ],
          responses: {
            200: { description: "Tilla e'loni o'chirildi" },
            404: { description: "Tilla e'lon topilmadi" }
          }
        }
      },
      '/api/favorites': {
        get: {
          tags: ['Favorites'],
          summary: "Sevimlilar ro'yxati",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Sevimlilar olindi' },
            401: { description: 'Token kerak' }
          }
        }
      },
      '/api/favorites/{goldId}': {
        post: {
          tags: ['Favorites'],
          summary: "Sevimliga qo'shish",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'goldId',
              in: 'path',
              required: true,
              schema: { type: 'integer' }
            }
          ],
          responses: {
            200: { description: "Sevimlilarga qo'shildi" },
            404: { description: 'Tilla topilmadi' }
          }
        },
        delete: {
          tags: ['Favorites'],
          summary: "Sevimlidan o'chirish",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'goldId',
              in: 'path',
              required: true,
              schema: { type: 'integer' }
            }
          ],
          responses: {
            200: { description: 'Sevimlidan olib tashlandi' }
          }
        }
      },
      '/api/cart': {
        get: {
          tags: ['Cart'],
          summary: "Savatcha ro'yxati",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Savatcha olindi' }
          }
        },
        post: {
          tags: ['Cart'],
          summary: "Savatchaga qo'shish",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CartAddInput' }
              }
            }
          },
          responses: {
            200: { description: "Savatchaga qo'shildi" },
            400: { description: 'goldId va quantity(>=1) majburiy' },
            404: { description: 'Tilla topilmadi' }
          }
        },
        delete: {
          tags: ['Cart'],
          summary: 'Savatchani tozalash',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Savatcha tozalandi' }
          }
        }
      }
    }
  },
  apis: []
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = { swaggerSpec };

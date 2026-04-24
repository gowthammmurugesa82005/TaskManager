const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Multi-Tenant Task Manager API',
      version: '1.0.0',
      description:
        'SaaS Task Management System with RBAC, Multi-tenancy, Audit Logs, JWT Auth, Pagination, and Filtering',
    },

    servers: [
      {
        url: 'http://localhost:5000/api/v1',
        description: 'Local Development Server',
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },

      schemas: {
        // ================= USER =================
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            name: { type: 'string' },
            role: { type: 'string', example: 'ADMIN' },
            organizationId: { type: 'string' },
          },
        },

        // ================= AUTH =================
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {
              type: 'object',
              properties: {
                accessToken: { type: 'string' },
                refreshToken: { type: 'string' },
              },
            },
          },
        },

        // ================= TASK =================
        Task: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            status: { type: 'string', example: 'TODO' },
            priority: { type: 'string', example: 'HIGH' },
            organizationId: { type: 'string' },
            createdById: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },

        // ================= PAGINATION =================
        PaginatedTasks: {
          type: 'object',
          properties: {
            tasks: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Task',
              },
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
                hasNext: { type: 'boolean' },
                hasPrev: { type: 'boolean' },
              },
            },
          },
        },

        // ================= AUDIT LOG =================
        AuditLog: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            action: { type: 'string', example: 'CREATE' },
            entity: { type: 'string', example: 'TASK' },
            entityId: { type: 'string' },
            userId: { type: 'string' },
            organizationId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },

    // global security (JWT required by default)
    security: [
      {
        bearerAuth: [],
      },
    ],
  },

  apis: ['./routes/v1/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
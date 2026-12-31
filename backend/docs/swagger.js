const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const routesGlob = path.join(__dirname, '../routes/**/*.js').replace(/\\/g, '/');
const modelsGlob = path.join(__dirname, '../models/**/*.js').replace(/\\/g, '/');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'EduMentor API',
      version: '1.0.0',
      description: 'API documentation for the EduMentor Platform',
      contact: {
        name: 'EduMentor Support',
        email: 'support@edumentor.com',
      },
    },
    servers: [
      {
        url: process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`,
        description: 'Development Server',
      },
      {
        url: 'https://api.edumentor.com',
        description: 'Production Server',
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
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [routesGlob, modelsGlob],
};

const specs = swaggerJsdoc(options);
module.exports = specs;

const swaggerJsdoc = require('swagger-jsdoc');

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
        url: 'http://localhost:5000',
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
  apis: ['./routes/**/*.js', './models/**/*.js'],
};

const specs = swaggerJsdoc(options);
module.exports = specs;

import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

export const swaggerDocs = (app: Express, port: number) => {
  const options = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "Project API",
        version: "1.0.0",
        description: "Express + TypeScript + JWT API Documentation",
      },
      servers: [{url: `http://localhost:${process.env.PORT}`}],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
        schemas: {
          ServiceResponse: {
            type: "object",
            properties: {
              success: {
                type: "boolean",
                example: true,
              },
              message: {
                type: "string",
                example: "Operation successful",
              },
              data: {
                type: "object",
                nullable: true,
                example: {
                  userId: "123456",
                  email: "test@example.com",
                },
              },
            },
          },
          User: {
            type: "object",
            properties: {
              _id: { type: "string" },
              email: { type: "string" },
              userName: { type: "string" },
              fullName: { type: "string" },
              privacyAccepted: { type: "boolean" },
              createdAt: { type: "string" },
              updatedAt: { type: "string" },
            },
          },
          UserUpdate: {
            type: "object",
            properties: {
              email: { type: "string" },
              userName: { type: "string" },
              fullName: { type: "string" },
              password: { type: "string" },
            },
          },
          AuthLogin: {
            type: "object",
            properties: {
              email: { type: "string" },
              password: { type: "string" },
            },
          },
          AuthRegister: {
            type: "object",
            properties: {
              email: { type: "string" },
              userName: { type: "string" },
              password: { type: "string" },
              fullName: { type: "string" },
              privacyAccepted: { type: "boolean" },
            },
          },
        },
      },
      security: [{ bearerAuth: [] }],
    },
    apis: ["./src/routes/*.ts"], // Route dosyalarını oku
  };

  const swaggerSpec = swaggerJsdoc(options);
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log(`📘 Swagger Docs: http://localhost:${port}/api-docs`);
};

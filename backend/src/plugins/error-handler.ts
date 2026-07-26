import type { FastifyInstance } from "fastify";

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, _req, reply) => {
    app.log.error(error);
    const err = error as Error & { statusCode?: number; name?: string };
    if (err.name === "ZodError") {
      return reply.code(400).send({ error: "Validation failed", details: err });
    }
    const status = err.statusCode || 500;
    return reply.code(status).send({
      error: err.message || "Internal server error",
    });
  });
}

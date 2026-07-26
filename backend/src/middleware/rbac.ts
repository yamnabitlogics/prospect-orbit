import type { FastifyReply, FastifyRequest } from "fastify";
import type { UserRole } from "@prisma/client";

export function requireRole(...roles: UserRole[]) {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const user = req.user as { role?: UserRole };
    if (!user?.role || !roles.includes(user.role)) {
      return reply.code(403).send({ error: "Forbidden" });
    }
  };
}

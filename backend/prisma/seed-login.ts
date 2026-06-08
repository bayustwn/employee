import * as argon2 from "argon2";
import { PrismaClient } from "../src/generated/prisma/client";

const ADMIN_LOGIN = {
  username: "admin",
  email: "admin@example.com",
  password: "ChangeMe123!",
} as const;

export async function seedLogin(prisma: PrismaClient) {
  const passwordHash = await argon2.hash(ADMIN_LOGIN.password, {
    type: argon2.argon2id,
  });

  await prisma.user.upsert({
    where: { email: ADMIN_LOGIN.email },
    update: {
      username: ADMIN_LOGIN.username,
      passwordHash,
      isActive: true,
      failedLoginCount: 0,
      lockedUntil: null,
      passwordChangedAt: new Date(),
    },
    create: {
      username: ADMIN_LOGIN.username,
      email: ADMIN_LOGIN.email,
      passwordHash,
    },
  });
}

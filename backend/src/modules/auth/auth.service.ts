import {
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { randomUUID, createHash } from "node:crypto";
import { User } from "../../generated/prisma/client";
import {
  AUTH_COOKIE_DEFAULT_NAME,
  LOGIN_LOCK_MINUTES,
  LOGIN_MAX_FAILED_ATTEMPTS,
} from "../../common/constants/auth.constants";
import { JwtSessionPayload } from "../../common/types/jwt-session-payload.type";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";

type LoginContext = {
  ipAddress?: string;
  userAgent?: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  get cookieName() {
    return this.config.get<string>("SESSION_COOKIE_NAME", AUTH_COOKIE_DEFAULT_NAME);
  }

  async login(dto: LoginDto, context: LoginContext) {
    const identifier = dto.identifier.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });

    if (!user || !user.isActive || this.isLocked(user)) {
      await this.verifyPasswordAgainstDummyHash(dto.password);
      throw new UnauthorizedException("Invalid credentials.");
    }

    const passwordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordValid) {
      await this.registerFailedLogin(user.id, user.failedLoginCount);
      throw new UnauthorizedException("Invalid credentials.");
    }

    const sessionTtlSeconds = this.config.get<number>("SESSION_TTL_SECONDS", 3600);
    const expiresAt = new Date(Date.now() + sessionTtlSeconds * 1000);
    const jti = randomUUID();
    const jtiHash = createHash("sha256").update(jti).digest("hex");

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        jtiHash,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
        expiresAt,
      },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    const payload: JwtSessionPayload = {
      sub: user.id,
      sid: session.id,
      jti,
    };

    const token = await this.jwt.signAsync(payload, {
      expiresIn: sessionTtlSeconds,
    });

    return {
      user: this.toPublicUser(user),
      cookie: {
        name: this.cookieName,
        value: token,
        maxAgeMs: sessionTtlSeconds * 1000,
      },
    };
  }

  async logout(cookies?: Record<string, string>) {
    const token = cookies?.[this.cookieName];
    if (!token) {
      return;
    }

    try {
      const payload = await this.jwt.verifyAsync<JwtSessionPayload>(token, {
        secret: this.config.getOrThrow<string>("JWT_SECRET"),
      });
      await this.prisma.session.updateMany({
        where: {
          id: payload.sid,
          userId: payload.sub,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    } catch {
      return;
    }
  }

  private isLocked(user: User) {
    return Boolean(user.lockedUntil && user.lockedUntil > new Date());
  }

  private async registerFailedLogin(userId: string, currentCount: number) {
    const nextCount = currentCount + 1;
    const lockedUntil =
      nextCount >= LOGIN_MAX_FAILED_ATTEMPTS
        ? new Date(Date.now() + LOGIN_LOCK_MINUTES * 60 * 1000)
        : null;

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginCount: nextCount,
        lockedUntil,
      },
    });
  }

  private async verifyPasswordAgainstDummyHash(password: string) {
    const dummyHash =
      "$argon2id$v=19$m=65536,t=3,p=4$5Z5cx2f8bnkbG8CkTCwR9w$BWJvP/yHe1OB2C11Sjr3pO+Hi4wwASuzIOTbJGDlbUc";
    try {
      await argon2.verify(dummyHash, password);
    } catch {
      return;
    }
  }

  private toPublicUser(user: User) {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
    };
  }
}

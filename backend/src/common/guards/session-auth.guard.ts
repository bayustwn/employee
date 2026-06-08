import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { createHash } from "node:crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { AUTH_COOKIE_DEFAULT_NAME } from "../constants/auth.constants";
import { AuthenticatedUser } from "../types/authenticated-user.type";
import { JwtSessionPayload } from "../types/jwt-session-payload.type";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      cookies?: Record<string, string>;
      user?: AuthenticatedUser;
    }>();
    const cookieName = this.config.get<string>(
      "SESSION_COOKIE_NAME",
      AUTH_COOKIE_DEFAULT_NAME,
    );
    const token = request.cookies?.[cookieName];

    if (!token) {
      throw new UnauthorizedException("Authentication required.");
    }

    let payload: JwtSessionPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtSessionPayload>(token, {
        secret: this.config.getOrThrow<string>("JWT_SECRET"),
      });
    } catch {
      throw new UnauthorizedException("Invalid session.");
    }

    const session = await this.prisma.session.findUnique({
      where: { id: payload.sid },
      include: { user: true },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      session.userId !== payload.sub ||
      !session.user.isActive
    ) {
      throw new UnauthorizedException("Invalid session.");
    }

    const jtiHash = createHash("sha256").update(payload.jti).digest("hex");
    if (session.jtiHash !== jtiHash) {
      throw new UnauthorizedException("Invalid session.");
    }

    request.user = {
      id: session.user.id,
      username: session.user.username,
      email: session.user.email,
    };

    return true;
  }
}

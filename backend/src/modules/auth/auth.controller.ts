import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Throttle } from "@nestjs/throttler";
import { Request, Response } from "express";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from "../../common/constants/auth.constants";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { SessionAuthGuard } from "../../common/guards/session-auth.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user.type";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Get("csrf")
  getCsrfToken(@Res({ passthrough: true }) response: Response) {
    const csrfToken = randomBytes(32).toString("hex");

    response.cookie(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      secure: this.config.get<string>("COOKIE_SECURE") === "true",
      sameSite: "lax",
      path: "/",
    });

    return { csrfToken };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.assertCsrfToken(request);

    const result = await this.authService.login(dto, {
      ipAddress: request.ip,
      userAgent: request.headers["user-agent"],
    });

    response.cookie(result.cookie.name, result.cookie.value, {
      httpOnly: true,
      secure: this.config.get<string>("COOKIE_SECURE") === "true",
      sameSite: "lax",
      maxAge: result.cookie.maxAgeMs,
      path: "/",
    });

    return {
      user: result.user,
    };
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    this.assertCsrfToken(request);

    await this.authService.logout(request.cookies);
    response.clearCookie(this.authService.cookieName, {
      httpOnly: true,
      secure: this.config.get<string>("COOKIE_SECURE") === "true",
      sameSite: "lax",
      path: "/",
    });
    response.clearCookie(CSRF_COOKIE_NAME, {
      httpOnly: false,
      secure: this.config.get<string>("COOKIE_SECURE") === "true",
      sameSite: "lax",
      path: "/",
    });
  }

  @Get("me")
  @UseGuards(SessionAuthGuard)
  me(@CurrentUser() user: AuthenticatedUser) {
    return { user };
  }

  private assertCsrfToken(request: Request) {
    const csrfCookie = request.cookies?.[CSRF_COOKIE_NAME];
    const csrfHeader = request.headers[CSRF_HEADER_NAME];
    const csrfToken = Array.isArray(csrfHeader) ? csrfHeader[0] : csrfHeader;

    if (!csrfCookie || !csrfToken || !this.safeCompare(csrfCookie, csrfToken)) {
      throw new ForbiddenException("Invalid CSRF token.");
    }
  }

  private safeCompare(a: string, b: string) {
    const left = Buffer.from(a);
    const right = Buffer.from(b);

    return left.length === right.length && timingSafeEqual(left, right);
  }
}

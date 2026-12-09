import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import Redis from "ioredis";
import { plainToInstance } from "class-transformer";
import { isObject, validateSync } from "class-validator";
import { createValidationException } from "../../../common/exceptions/validation.exception";
import { REDIS_CLIENT } from "../../../common/redis/redis.constants";
import { randomToken, safeEqual } from "../auth.utils";
import { GoogleOAuthStateDto } from "../dto/google-oauth-state.dto";

export const GOOGLE_OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class GoogleOAuthStateService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async create(stateInput: unknown) {
    const params = new URLSearchParams(
      typeof stateInput === "string" ? stateInput : "",
    );
    const state = this.validateState(Object.fromEntries(params));
    const stateId = randomToken();
    await this.redis.set(
      this.stateKey(stateId),
      JSON.stringify(state),
      "PX",
      GOOGLE_OAUTH_STATE_TTL_MS,
    );
    return stateId;
  }

  async consume(
    stateId: unknown,
    cookieStateId: string | null,
  ): Promise<GoogleOAuthStateDto> {
    if (
      typeof stateId !== "string" ||
      !cookieStateId ||
      !safeEqual(stateId, cookieStateId)
    ) {
      throw new UnauthorizedException("Invalid OAuth state");
    }

    const storedState = await this.redis.getdel(this.stateKey(stateId));
    try {
      const payload: unknown =
        storedState === null ? null : JSON.parse(storedState);
      return this.validateState(payload);
    } catch {
      throw new UnauthorizedException("Invalid or expired OAuth state");
    }
  }

  private validateState(payload: unknown): GoogleOAuthStateDto {
    const state = plainToInstance(
      GoogleOAuthStateDto,
      isObject(payload) ? payload : {},
      { excludeExtraneousValues: true },
    );
    const errors = validateSync(state, { stopAtFirstError: true });
    if (errors.length) throw createValidationException(errors);
    return state;
  }

  private stateKey(stateId: string) {
    return `auth:oauth-state:json:${stateId}`;
  }
}

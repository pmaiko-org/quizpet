import { ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request } from "express";
import { OAUTH_STATE_COOKIE } from "../auth.constants";
import { getCookie } from "../auth.utils";
import type { TGoogleOAuthResponse } from "../interfaces/google-oauth-response.interface";
import { GoogleOAuthStateService } from "./google-oauth-state.service";

@Injectable()
export class GoogleOAuthGuard extends AuthGuard("google") {
  constructor(private readonly stateService: GoogleOAuthStateService) {
    super();
  }

  async canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    if (request.query.code || request.query.error) {
      const response = http.getResponse<TGoogleOAuthResponse>();
      response.locals.oauthState = await this.stateService.consume(
        request.query.state,
        getCookie(request, OAUTH_STATE_COOKIE),
      );
    }
    return super.canActivate(context) as Promise<boolean>;
  }

  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const { state } = request.query;
    return typeof state === "string" ? { state } : {};
  }
}

import { ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";
import { OAUTH_STATE_COOKIE } from "../auth.constants";
import { getCookie } from "../auth.utils";
import { GoogleOAuthStateService } from "./google-oauth-state.service";

@Injectable()
export class GoogleOAuthGuard extends AuthGuard("google") {
  constructor(private readonly stateService: GoogleOAuthStateService) {
    super();
  }

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.query.code || request.query.error) {
      const response = context.switchToHttp().getResponse<Response>();
      response.locals.oauthReturnTo = await this.stateService.consume(
        request.query.state,
        getCookie(request, OAUTH_STATE_COOKIE),
      );
    }
    return super.canActivate(context) as Promise<boolean>;
  }

  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    return { state: request.query.state };
  }
}

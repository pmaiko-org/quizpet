import { ArgumentsHost, Catch, UnauthorizedException } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import type { TGoogleOAuthResponse } from "../interfaces/google-oauth-response.interface";

@Catch()
export class GoogleOAuthExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<TGoogleOAuthResponse>();
    const returnTo = response.locals.oauthState?.returnTo;
    if (returnTo) {
      return response.redirect(`${returnTo}?error=google_auth_failed`);
    }
    if (exception instanceof UnauthorizedException) {
      return response.redirect("/api/auth/google-state-invalid");
    }
    return super.catch(exception, host);
  }
}

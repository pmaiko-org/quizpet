import { UnauthorizedException } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";
import { GoogleOAuthExceptionFilter } from "./google-oauth-exception.filter";

describe("GoogleOAuthExceptionFilter", () => {
  const filter = new GoogleOAuthExceptionFilter();

  it("redirects errors to the validated return path", () => {
    const response = {
      locals: { oauthState: { returnTo: "/en/login" } },
      redirect: jest.fn(),
    };
    const host = { switchToHttp: () => ({ getResponse: () => response }) };

    filter.catch(new Error(), host as never);

    expect(response.redirect).toHaveBeenCalledWith(
      "/en/login?error=google_auth_failed",
    );
  });

  it("delegates the invalid-state redirect to the frontend", () => {
    const response = {
      locals: {},
      redirect: jest.fn(),
    };
    const host = { switchToHttp: () => ({ getResponse: () => response }) };

    filter.catch(new UnauthorizedException(), host as never);

    expect(response.redirect).toHaveBeenCalledWith(
      "/api/auth/google-state-invalid",
    );
  });

  it("delegates unexpected errors before state is consumed to Nest", () => {
    const error = new Error("Redis unavailable");
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ locals: {} }) }),
    };
    const fallback = jest
      .spyOn(BaseExceptionFilter.prototype, "catch")
      .mockImplementation(() => {});

    try {
      filter.catch(error, host as never);
      expect(fallback).toHaveBeenCalledWith(error, host);
    } finally {
      fallback.mockRestore();
    }
  });
});

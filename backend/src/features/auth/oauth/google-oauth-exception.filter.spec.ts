import { GoogleOAuthExceptionFilter } from "./google-oauth-exception.filter";

describe("GoogleOAuthExceptionFilter", () => {
  it.each([
    ["/en/login", "/en/login"],
    [undefined, "/login"],
  ])("preserves the validated return path %s", (path, expected) => {
    const response = {
      locals: { oauthReturnTo: path },
      redirect: jest.fn(),
    };
    const host = {
      switchToHttp: () => ({ getResponse: () => response }),
    };
    new GoogleOAuthExceptionFilter().catch(new Error(), host as never);
    expect(response.redirect).toHaveBeenCalledWith(
      `${expected}?error=google_auth_failed`,
    );
  });
});

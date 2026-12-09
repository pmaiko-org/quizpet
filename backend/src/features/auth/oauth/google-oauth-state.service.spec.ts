import { BadRequestException } from "@nestjs/common";
import {
  GOOGLE_OAUTH_STATE_TTL_MS,
  GoogleOAuthStateService,
} from "./google-oauth-state.service";

describe("GoogleOAuthStateService", () => {
  const redis = { set: jest.fn(), getdel: jest.fn() };
  const service = new GoogleOAuthStateService(redis as never);

  beforeEach(() => jest.resetAllMocks());

  it("stores the validated state as JSON", async () => {
    const state = await service.create(
      "returnTo=%2Fen%2Flogin&unexpected=ignored",
    );

    expect(state).toMatch(/^[a-zA-Z0-9_-]{43}$/);
    expect(redis.set).toHaveBeenCalledWith(
      `auth:oauth-state:json:${state}`,
      JSON.stringify({ returnTo: "/en/login" }),
      "PX",
      GOOGLE_OAUTH_STATE_TTL_MS,
    );
  });

  it("returns the stored state object", async () => {
    const state = "a".repeat(43);
    redis.getdel.mockResolvedValueOnce(
      JSON.stringify({ returnTo: "/en/login" }),
    );

    await expect(service.consume(state, state)).resolves.toEqual({
      returnTo: "/en/login",
    });
  });

  it.each(
    [
      "returnTo=https://example.com",
      "returnTo=//example.com",
      "returnTo=/\\example.com",
      "returnTo=/login?x=1",
      "other=1",
      undefined,
      ["returnTo=/en/login"],
    ].map(query => [query]),
  )("rejects an invalid return path: %s", async query => {
    await expect(service.create(query)).rejects.toThrow(BadRequestException);
    expect(redis.set).not.toHaveBeenCalled();
  });

  it("rejects missing state after a single Redis lookup", async () => {
    const state = "a".repeat(43);
    redis.getdel.mockResolvedValueOnce(null);

    await expect(service.consume(state, state)).rejects.toThrow(
      "Invalid or expired OAuth state",
    );
    expect(redis.getdel).toHaveBeenCalledTimes(1);
    expect(redis.getdel).toHaveBeenCalledWith(`auth:oauth-state:json:${state}`);
  });

  it.each([
    "{}",
    "null",
    "/en/login",
    "invalid JSON",
    '{"returnTo":"//example.com"}',
  ])("rejects malformed stored state: %s", async storedState => {
    redis.getdel.mockResolvedValueOnce(storedState);

    await expect(service.consume("state", "state")).rejects.toThrow(
      "Invalid or expired OAuth state",
    );
    expect(redis.getdel).toHaveBeenCalledTimes(1);
  });

  it("leaves state available when the cookie does not match", async () => {
    await expect(service.consume("state", "other")).rejects.toThrow(
      "Invalid OAuth state",
    );
    expect(redis.getdel).not.toHaveBeenCalled();
  });
});

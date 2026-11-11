import { GoogleOAuthStateService } from "./google-oauth-state.service";

describe("GoogleOAuthStateService", () => {
  const redis = { set: jest.fn(), getdel: jest.fn() };
  const service = new GoogleOAuthStateService(redis as never);

  beforeEach(() => jest.resetAllMocks());

  it.each(["/en/login", "/login"])(
    "preserves the login path %s in single-use state",
    async path => {
      const state = await service.create(path);
      expect(redis.set).toHaveBeenCalledWith(
        `auth:oauth-state:${state}`,
        path,
        "EX",
        600,
      );
      redis.getdel.mockResolvedValue(path);
      await expect(service.consume(state, state)).resolves.toBe(path);
      redis.getdel.mockResolvedValue(null);
      await expect(service.consume(state, state)).rejects.toThrow(
        "OAuth state expired",
      );
    },
  );

  it.each([
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/login?x=1",
    ["/en/login"],
    undefined,
  ])("rejects unsafe return paths: %s", async path => {
    await service.create(path);
    expect(redis.set).toHaveBeenCalledWith(
      expect.any(String),
      "/login",
      "EX",
      600,
    );
  });

  it("does not consume state when the cookie does not match", async () => {
    await expect(service.consume("state", "other")).rejects.toThrow(
      "Invalid OAuth state",
    );
    expect(redis.getdel).not.toHaveBeenCalled();
  });
});

import { expect, mock, test } from "bun:test";

const socialCalls: { provider: string; callbackURL: string }[] = [];
const ssoCalls: { email: string; callbackURL: string }[] = [];

mock.module("@better-auth/expo/client", () => ({
  expoClient: () => ({}),
}));
mock.module("@better-auth/sso/client", () => ({
  ssoClient: () => ({}),
}));
mock.module("expo-secure-store", () => ({}));
mock.module("better-auth/react", () => ({
  createAuthClient: () => ({
    signIn: {
      social: async (input: { provider: string; callbackURL: string }) => {
        socialCalls.push(input);
        return {};
      },
      sso: async (input: { email: string; callbackURL: string }) => {
        ssoCalls.push(input);
        return {};
      },
    },
  }),
}));

const { providerName, signInEnterprise, signInWith } = await import(
  "../src/auth"
);

test("starts Google sign-in through Better Auth with an Expo deep-link callback", async () => {
  socialCalls.length = 0;

  await signInWith("google");

  expect(providerName("google")).toBe("Google");
  expect(socialCalls).toEqual([
    { provider: "google", callbackURL: "openbotmobile://" },
  ]);
});

test.each(["google", "microsoft", "okta"] as const)(
  "uses the web app's same social sign-in method for %s",
  async (provider) => {
    socialCalls.length = 0;

    await signInWith(provider);

    expect(socialCalls[0]?.provider).toBe(provider);
  },
);

test("passes company sign-in through the Expo callback", async () => {
  ssoCalls.length = 0;

  await signInEnterprise("person@example.com");

  expect(ssoCalls).toEqual([
    { email: "person@example.com", callbackURL: "openbotmobile://" },
  ]);
});

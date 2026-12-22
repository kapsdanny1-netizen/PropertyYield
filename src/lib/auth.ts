import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { getStore } from "@/lib/store";
import type { CurrencyCode, UserRole } from "@/types";

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email", placeholder: "you@example.com" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null;
      const user = await getStore().findUserByEmail(credentials.email);
      if (!user || !user.passwordHash) return null;
      const valid = await bcrypt.compare(credentials.password, user.passwordHash);
      if (!valid) return null;
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role,
        walletBalance: user.walletBalance,
        currency: user.currency,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    })
  );
}

// Embedded HTTPS previews are cross-site frames. Partitioned, secure cookies allow
// the preview to retain a session without changing normal production defaults.
const embeddedPreview = process.env.PY_EMBEDDED_PREVIEW === "true";
const previewCookieOptions = {
  httpOnly: true,
  sameSite: "none" as const,
  path: "/",
  secure: true,
  partitioned: true,
};

export const authOptions: NextAuthOptions = {
  ...(embeddedPreview ? {
    useSecureCookies: true,
    cookies: {
      sessionToken: { name: "__Secure-next-auth.session-token", options: previewCookieOptions },
      callbackUrl: { name: "__Secure-next-auth.callback-url", options: previewCookieOptions },
      csrfToken: { name: "__Host-next-auth.csrf-token", options: previewCookieOptions },
      pkceCodeVerifier: { name: "__Secure-next-auth.pkce.code_verifier", options: { ...previewCookieOptions, maxAge: 900 } },
      state: { name: "__Secure-next-auth.state", options: { ...previewCookieOptions, maxAge: 900 } },
      nonce: { name: "__Secure-next-auth.nonce", options: previewCookieOptions },
    },
  } : {}),
  secret:
    process.env.NEXTAUTH_SECRET ||
    "propertyyield-demo-secret-change-me-in-production-0123456789",
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
    newUser: "/dashboard",
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" || account?.provider === "github") {
        const email = user.email?.toLowerCase().trim();
        if (!email) return false;
        const store = getStore();
        let dbUser = await store.findUserByEmail(email);
        if (!dbUser) {
          dbUser = await store.createUser({
            name: user.name || email.split("@")[0],
            email,
            passwordHash: null,
            role: "USER",
          });
        }
        user.id = dbUser.id;
        (user as unknown as Record<string, unknown>).role = dbUser.role;
        (user as unknown as Record<string, unknown>).walletBalance = dbUser.walletBalance;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.sub = user.id;
        token.role = (user.role as UserRole) ?? "USER";
        token.walletBalance = user.walletBalance ?? 250000;
        token.currency = (user.currency as CurrencyCode) ?? "USD";
      }
      const idToLoad = (token.id || token.sub) as string | undefined;
      if (idToLoad) {
        try {
          const fresh = await getStore().findUserById(idToLoad);
          if (fresh) {
            token.id = fresh.id;
            token.sub = fresh.id;
            token.role = fresh.role;
            token.walletBalance = fresh.walletBalance;
            token.currency = fresh.currency;
            token.name = fresh.name;
            token.email = fresh.email;
          }
        } catch {
          // Keep existing token values if store lookup fails transiently
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id || token.sub) as string;
        session.user.role = (token.role as UserRole) ?? "USER";
        session.user.walletBalance =
          typeof token.walletBalance === "number" ? token.walletBalance : 0;
        session.user.currency = (token.currency as CurrencyCode) ?? "USD";
      }
      return session;
    },
  },
};

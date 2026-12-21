import { withAuth } from "next-auth/middleware";

export default withAuth({
  secret:
    process.env.NEXTAUTH_SECRET ||
    "propertyyield-demo-secret-change-me-in-production-0123456789",
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/portfolio/:path*",
    "/invest/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/notifications/:path*",
  ],
};

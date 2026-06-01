import { withAuth } from "next-auth/middleware";

/**
 * Edge protection for every /admin route except the login page.
 * `authorized` must return true for the request to proceed — we require a
 * valid NextAuth token, otherwise the user is redirected to /admin/login.
 * (The (dashboard) route-group layout repeats this check server-side.)
 */
export default withAuth({
  pages: { signIn: "/admin/login" },
  callbacks: {
    authorized: ({ token }) => Boolean(token),
  },
});

export const config = {
  matcher: [
    // every /admin path except /admin/login
    "/admin",
    "/admin/((?!login$|login/).*)",
  ],
};

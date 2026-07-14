import type { NextAuthConfig } from "next-auth";

// Konfigurasi ini AMAN untuk Edge Runtime (middleware) karena tidak
// mengimpor Prisma/Drizzle/bcrypt. Providers (yang butuh akses database)
// ditambahkan terpisah di src/lib/auth.ts, dipakai di API routes & server
// components yang berjalan di Node.js runtime.
export const authConfig: NextAuthConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "ADMIN" | "USER";
      }
      return session;
    },
  },
};

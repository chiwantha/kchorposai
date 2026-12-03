import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { query } from "@/lib/db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: {},

        password: {},
      },

      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const sql = `
          SELECT eu.* , em.first_name, em.last_name, ed.designation
          FROM emp_users eu
          INNER JOIN emp_master em ON em.id = eu.emp_id
          INNER JOIN emp_designation ed ON ed.id = em.designation_id
          WHERE eu.username = ? AND eu.state = 1 AND em.state = 1
          LIMIT 1
        `;

        const users = await query(sql, [credentials.username]);

        if (!users || users.length === 0) {
          return null;
        }

        const user = users[0];

        const match = await bcrypt.compare(credentials.password, user.password);

        if (!match) {
          return null;
        }

        return {
          id: user.emp_id,
          username: user.username,
          role: user.role,
          designation: user.designation,
          first_name: user.first_name,
          last_name: user.last_name,
        };
      },
    }),
  ],

  pages: {
    signIn: "/auth/usr-login",
  },

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.username = user.username;
        token.first_name = user.first_name;
        token.last_name = user.last_name;
      }

      return token;
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.username = token.username;
      session.user.first_name = token.first_name;
      session.user.last_name = token.last_name;
      return session;
    },
  },

  secret: process.env.AUTH_SECRET,
});

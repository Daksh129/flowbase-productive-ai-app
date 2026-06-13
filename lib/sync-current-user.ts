import "server-only";

import { currentUser } from "@clerk/nextjs/server";
import { db, users } from "@/db";

export async function syncCurrentUser() {
  const user = await currentUser();

  if (!user) {
    return null;
  }

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress;

  if (!email) {
    return null;
  }

  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || null;

  const [savedUser] = await db
    .insert(users)
    .values({
      clerkId: user.id,
      name,
      email,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: users.clerkId,
      set: {
        name,
        email,
        updatedAt: new Date(),
      },
    })
    .returning();

  return savedUser;
}

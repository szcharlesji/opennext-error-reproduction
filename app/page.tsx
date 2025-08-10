import { PrismaClient } from "./generated/prisma"; // Make sure the path is correct
const prisma = new PrismaClient();

export default async function Home() {
  // This line forces Next.js to trace Prisma Client and its dependencies
  const users = await prisma.user.findMany();

  return (
    <div>
      <h1>Users:</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}

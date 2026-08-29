import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../lib/passwords";

// All demo accounts share this password so reviewers can sign in easily.
const DEMO_PASSWORD = "password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const USERS = [
  { email: "ada@example.com", name: "Ada Lovelace" },
  { email: "grace@example.com", name: "Grace Hopper" },
  { email: "alan@example.com", name: "Alan Turing" },
];

const welcomeContent = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Welcome to Collab Docs" }] },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "This is a seeded document. Try " },
        { type: "text", marks: [{ type: "bold" }], text: "bold" },
        { type: "text", text: ", " },
        { type: "text", marks: [{ type: "italic" }], text: "italic" },
        { type: "text", text: ", and " },
        { type: "text", marks: [{ type: "underline" }], text: "underline" },
        { type: "text", text: " from the toolbar, or use the usual keyboard shortcuts." },
      ],
    },
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Things to try" }] },
    {
      type: "bulletList",
      content: [
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Edit this document — it autosaves." }] }] },
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Create a new document from the home page." }] }] },
        { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Import a .txt or .md file." }] }] },
      ],
    },
  ],
};

async function main() {
  const users = [];
  for (const u of USERS) {
    const passwordHash = hashPassword(DEMO_PASSWORD);
    users.push(
      await prisma.user.upsert({
        where: { email: u.email },
        update: { name: u.name, passwordHash },
        create: { ...u, passwordHash },
      }),
    );
  }

  const existing = await prisma.document.findFirst({
    where: { ownerId: users[0].id, title: "Welcome to Collab Docs" },
  });
  if (!existing) {
    await prisma.document.create({
      data: { title: "Welcome to Collab Docs", content: welcomeContent, ownerId: users[0].id },
    });
  }

  console.log(`Seeded ${users.length} users:`, users.map((u) => u.email).join(", "));
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

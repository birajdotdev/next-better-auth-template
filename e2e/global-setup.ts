import { alice, bob, seedUsers } from "./support/users";

export default async function globalSetup() {
  await seedUsers([alice, bob]);
}

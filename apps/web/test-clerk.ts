import { clerkClient } from '@clerk/nextjs/server';

async function main() {
  console.log(typeof clerkClient);
  if (typeof clerkClient === 'function') {
    const client = await clerkClient();
    console.log("Client keys:", Object.keys(client));
  } else {
    console.log("clerkClient keys:", Object.keys(clerkClient));
  }
}

main();

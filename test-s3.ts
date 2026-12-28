import { testS3Connection } from "./server/awsStorage";

async function main() {
  const result = await testS3Connection();
  console.log("CLOUDVAULT S3 CONNECTION:", result);
}

main().catch(console.error);

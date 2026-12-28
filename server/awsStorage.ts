
import {
  S3Client,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";

const REGION = "ap-south-1";
const BUCKET_NAME = "cloudvault-backup-storage-2026";

const s3 = new S3Client({
  region: REGION,
});

export async function testS3Connection() {
  try {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        MaxKeys: 10,
      })
    );

    return {
      success: true,
      bucket: BUCKET_NAME,
      region: REGION,
      totalFiles: response.KeyCount ?? 0,
      files: (response.Contents ?? []).map((file) => ({
        name: file.Key,
        size: file.Size ?? 0,
        lastModified: file.LastModified,
      })),
    };
  } catch (error) {
    console.error("S3 connection failed:", error);
    throw new Error("Unable to connect to CloudVault S3 storage");
  }
}
export async function listBackupGroups() {
  const groups = new Map<
    string,
    {
      id: string;
      prefix: string;
      files: number;
      size: number;
      latestModified: Date | undefined;
    }
  >();

  let token: string | undefined;

  do {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: "backups/",
        ContinuationToken: token,
      })
    );

    for (const object of response.Contents ?? []) {
      if (!object.Key || object.Key.endsWith("/")) continue;

      const parts = object.Key.split("/");
      if (parts.length < 3) continue;

      const id = parts[1];
      const prefix = `backups/${id}/`;

      const group = groups.get(id) ?? {
        id,
        prefix,
        files: 0,
        size: 0,
        latestModified: undefined,
      };

      group.files += 1;
      group.size += object.Size ?? 0;

      if (
        object.LastModified &&
        (!group.latestModified ||
          object.LastModified > group.latestModified)
      ) {
        group.latestModified = object.LastModified;
      }

      groups.set(id, group);
    }

    token = response.NextContinuationToken;
  } while (token);

  return Array.from(groups.values()).sort(
    (a, b) =>
      (b.latestModified?.getTime() ?? 0) -
      (a.latestModified?.getTime() ?? 0)
  );
}
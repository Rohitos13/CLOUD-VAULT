
import {
  CloudWatchClient,
  GetMetricDataCommand,
} from "@aws-sdk/client-cloudwatch";

import {
  S3Client,
  ListObjectsV2Command,
  CopyObjectCommand,
} from "@aws-sdk/client-s3";

import {
  LambdaClient,
  InvokeCommand,
} from "@aws-sdk/client-lambda";

const REGION = "ap-south-1";
const BUCKET_NAME = "cloudvault-backup-storage-2026";
const LAMBDA_FUNCTION_NAME = "CloudVaultBackup";

const s3 = new S3Client({ region: REGION });
const lambda = new LambdaClient({ region: REGION });
const cloudWatch = new CloudWatchClient({ region: REGION });

type S3Object = {
  Key?: string;
  Size?: number;
  LastModified?: Date;
};

async function getAllS3Objects(prefix?: string): Promise<S3Object[]> {
  const objects: S3Object[] = [];
  let token: string | undefined;

  do {
    const response = await s3.send(
      new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: prefix,
        ContinuationToken: token,
      })
    );

    objects.push(...(response.Contents ?? []));
    token = response.NextContinuationToken;
  } while (token);

  return objects.filter(
    (object) => object.Key && !object.Key.endsWith("/")
  );
}

function validateBackupId(backupId: string) {
  if (!backupId || !/^[a-zA-Z0-9_-]+$/.test(backupId)) {
    throw new Error("Invalid backup ID");
  }

  return `backups/${backupId}/`;
}

export async function triggerBackup() {
  const response = await lambda.send(
    new InvokeCommand({
      FunctionName: LAMBDA_FUNCTION_NAME,
      InvocationType: "RequestResponse",
      Payload: Buffer.from(JSON.stringify({ source: "dashboard" })),
    })
  );

  const payload = response.Payload
    ? Buffer.from(response.Payload).toString("utf-8")
    : "";

  if (response.FunctionError) {
    throw new Error(`Lambda execution failed: ${payload}`);
  }

  return {
    success: true,
    statusCode: response.StatusCode,
    result: payload ? JSON.parse(payload) : null,
  };
}

export async function testS3Connection() {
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
}

export async function listBackupGroups() {
  const objects = await getAllS3Objects("backups/");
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

  for (const object of objects) {
    const key = object.Key!;
    const parts = key.split("/");
    if (parts.length < 3) continue;

    const id = parts[1];

    const group = groups.get(id) ?? {
      id,
      prefix: `backups/${id}/`,
      files: 0,
      size: 0,
      latestModified: undefined,
    };

    group.files++;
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

  return Array.from(groups.values()).sort(
    (a, b) =>
      (b.latestModified?.getTime() ?? 0) -
      (a.latestModified?.getTime() ?? 0)
  );
}

// ACTUAL OBJECTS INSIDE A BACKUP
export async function getBackupContents(backupId: string) {
  const prefix = validateBackupId(backupId);
  const objects = await getAllS3Objects(prefix);

  return {
    backupId,
    prefix,
    totalFiles: objects.length,
    totalBytes: objects.reduce(
      (sum, object) => sum + (object.Size ?? 0),
      0
    ),
    objects: objects.map((object) => ({
      key: object.Key!,
      name: object.Key!.slice(prefix.length),
      size: object.Size ?? 0,
      lastModified: object.LastModified ?? null,
    })),
  };
}

// RESTORE INTO A NEW FOLDER. ORIGINAL OBJECTS REMAIN UNTOUCHED.
export async function restoreBackup(backupId: string) {
  const sourcePrefix = validateBackupId(backupId);
  const backup = await getBackupContents(backupId);

  if (backup.totalFiles === 0) {
    throw new Error("This backup contains no files");
  }

  const restoreId = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const destinationPrefix = `restored/${restoreId}/`;
  let restoredFiles = 0;
  let restoredBytes = 0;

  for (const object of backup.objects) {
    const relativeKey = object.key.slice(sourcePrefix.length);
    const destinationKey = `${destinationPrefix}${relativeKey}`;

    const encodedSourceKey = object.key
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    await s3.send(
      new CopyObjectCommand({
        Bucket: BUCKET_NAME,
        Key: destinationKey,
        CopySource: `/${BUCKET_NAME}/${encodedSourceKey}`,
        MetadataDirective: "COPY",
      })
    );

    restoredFiles++;
    restoredBytes += object.size;
  }

  return {
    success: true,
    backupId,
    restoreId,
    sourcePrefix,
    destinationPrefix,
    restoredFiles,
    restoredBytes,
    message: "Backup objects copied successfully",
  };
}

export async function getStorageOverview() {
  const objects = await getAllS3Objects();

  let totalBytes = 0;
  let sourceBytes = 0;
  let backupBytes = 0;
  let otherBytes = 0;
  let sourceFiles = 0;
  let backupFiles = 0;
  let otherFiles = 0;

  for (const object of objects) {
    const size = object.Size ?? 0;
    const key = object.Key!;

    totalBytes += size;

    if (key.startsWith("source/")) {
      sourceBytes += size;
      sourceFiles++;
    } else if (key.startsWith("backups/")) {
      backupBytes += size;
      backupFiles++;
    } else {
      otherBytes += size;
      otherFiles++;
    }
  }

  const backupGroups = await listBackupGroups();
  const latestBackup = backupGroups[0]?.latestModified ?? null;

  const latestBackupAgeHours = latestBackup
    ? Math.max(0, (Date.now() - latestBackup.getTime()) / 3600000)
    : null;

  return {
    totalBytes,
    totalGB: Number((totalBytes / 1024 ** 3).toFixed(4)),
    totalFiles: objects.length,
    sourceBytes,
    backupBytes,
    otherBytes,
    sourceFiles,
    backupFiles,
    otherFiles,
    backupCount: backupGroups.length,
    latestBackup,
    latestBackupAgeHours:
      latestBackupAgeHours === null
        ? null
        : Number(latestBackupAgeHours.toFixed(2)),
    recoveryStatus:
      backupGroups.length === 0 ? "No backups" : "Backups available",
  };
}

export async function getStorageDistribution() {
  const storage = await getStorageOverview();

  const categories = [
    { name: "Source Files", bytes: storage.sourceBytes },
    { name: "Backups", bytes: storage.backupBytes },
    { name: "Other Files", bytes: storage.otherBytes },
  ];

  return categories.map((item) => ({
    ...item,
    value:
      storage.totalBytes > 0
        ? Number(((item.bytes / storage.totalBytes) * 100).toFixed(2))
        : 0,
  }));
}

export async function getBackupHistory() {
  const objects = await getAllS3Objects("backups/");
  const daily = new Map<string, { bytes: number; files: number }>();

  for (const object of objects) {
    if (!object.LastModified) continue;

    const day = object.LastModified.toISOString().slice(0, 10);
    const entry = daily.get(day) ?? { bytes: 0, files: 0 };

    entry.bytes += object.Size ?? 0;
    entry.files++;
    daily.set(day, entry);
  }

  const result = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - i);

    const key = date.toISOString().slice(0, 10);
    const entry = daily.get(key) ?? { bytes: 0, files: 0 };

    result.push({
      date: key,
      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
        timeZone: "UTC",
      }),
      bytes: entry.bytes,
      files: entry.files,
      sizeMB: Number((entry.bytes / 1024 ** 2).toFixed(2)),
    });
  }

  return result;
}

export async function getLambdaDailyActivity() {
  const endTime = new Date();
  const startTime = new Date(
    endTime.getTime() - 7 * 24 * 60 * 60 * 1000
  );

  const response = await cloudWatch.send(
    new GetMetricDataCommand({
      StartTime: startTime,
      EndTime: endTime,
      MetricDataQueries: [
        {
          Id: "invocations",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "Invocations",
              Dimensions: [
                { Name: "FunctionName", Value: LAMBDA_FUNCTION_NAME },
              ],
            },
            Period: 86400,
            Stat: "Sum",
          },
          ReturnData: true,
        },
        {
          Id: "errors",
          MetricStat: {
            Metric: {
              Namespace: "AWS/Lambda",
              MetricName: "Errors",
              Dimensions: [
                { Name: "FunctionName", Value: LAMBDA_FUNCTION_NAME },
              ],
            },
            Period: 86400,
            Stat: "Sum",
          },
          ReturnData: true,
        },
      ],
    })
  );

  const invocationResult = response.MetricDataResults?.find(
    (item) => item.Id === "invocations"
  );
  const errorResult = response.MetricDataResults?.find(
    (item) => item.Id === "errors"
  );

  const daily = new Map<string, { success: number; failed: number }>();

  for (const [index, timestamp] of (
    invocationResult?.Timestamps ?? []
  ).entries()) {
    const key = timestamp.toISOString().slice(0, 10);
    const entry = daily.get(key) ?? { success: 0, failed: 0 };
    entry.success = invocationResult?.Values?.[index] ?? 0;
    daily.set(key, entry);
  }

  for (const [index, timestamp] of (
    errorResult?.Timestamps ?? []
  ).entries()) {
    const key = timestamp.toISOString().slice(0, 10);
    const entry = daily.get(key) ?? { success: 0, failed: 0 };
    entry.failed = errorResult?.Values?.[index] ?? 0;
    daily.set(key, entry);
  }

  return Array.from(daily.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => ({
      date,
      day: new Date(`${date}T00:00:00Z`).toLocaleDateString(
        "en-IN",
        { weekday: "short", timeZone: "UTC" }
      ),
      success: Math.max(0, values.success - values.failed),
      failed: values.failed,
    }));
}

export async function getLambdaMetrics() {
  const endTime = new Date();
  const startTime = new Date(
    endTime.getTime() - 24 * 60 * 60 * 1000
  );

  const metricNames = [
    { id: "invocations", name: "Invocations", stat: "Sum" },
    { id: "errors", name: "Errors", stat: "Sum" },
    { id: "duration", name: "Duration", stat: "Average" },
    { id: "throttles", name: "Throttles", stat: "Sum" },
  ] as const;

  const response = await cloudWatch.send(
    new GetMetricDataCommand({
      StartTime: startTime,
      EndTime: endTime,
      MetricDataQueries: metricNames.map((metric) => ({
        Id: metric.id,
        MetricStat: {
          Metric: {
            Namespace: "AWS/Lambda",
            MetricName: metric.name,
            Dimensions: [
              { Name: "FunctionName", Value: LAMBDA_FUNCTION_NAME },
            ],
          },
          Period: 300,
          Stat: metric.stat,
        },
        ReturnData: true,
      })),
    })
  );

  const getTotal = (id: string) =>
    response.MetricDataResults
      ?.find((item) => item.Id === id)
      ?.Values?.reduce((total, value) => total + value, 0) ?? 0;

  const invocations = getTotal("invocations");
  const errors = getTotal("errors");

  const durationValues =
    response.MetricDataResults?.find(
      (item) => item.Id === "duration"
    )?.Values ?? [];

  const averageDurationMs =
    durationValues.length > 0
      ? durationValues.reduce((sum, value) => sum + value, 0) /
        durationValues.length
      : 0;

  return {
    invocations,
    errors,
    successfulInvocations: Math.max(0, invocations - errors),
    averageDurationMs,
    throttles: getTotal("throttles"),
  };
}

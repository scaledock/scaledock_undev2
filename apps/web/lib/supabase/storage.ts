import { createClient } from '@supabase/supabase-js';
import { TRPCError } from '@trpc/server';

// We need the service role key for backend operations to bypass RLS when generating signed URLs 
// if the bucket is fully private.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy_key';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export const APPROVALS_BUCKET = "approvals";
export const CLIENT_FILES_BUCKET = "client-files";
export const AGENCY_ASSETS_BUCKET = "agency-assets";

/**
 * Extracts the relative storage path from a legacy Supabase public URL.
 * Example: "https://xxx.supabase.co/storage/v1/object/public/client-files/123/file.pdf" -> "123/file.pdf"
 */
export function extractStoragePath(url: string, bucket: string): string {
  if (!url) return '';
  if (!url.startsWith('http')) return url; // Already a storage path

  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const bucketIndex = pathParts.indexOf(bucket);
    if (bucketIndex !== -1 && bucketIndex < pathParts.length - 1) {
      // Decode the URI component to handle spaces and special characters in paths
      return decodeURIComponent(pathParts.slice(bucketIndex + 1).join('/'));
    }
  } catch (e) {
    console.error("Failed to parse legacy URL:", url);
  }
  return url;
}

/**
 * EVERY SIGNED URL MUST BE GENERATED IN A SERVER COMPONENT OR SERVER ACTION.
 * NEVER CACHE THESE URLS CLIENT-SIDE.
 * 
 * Creates a signed URL valid for 5 minutes (300 seconds) for downloading
 */
export async function generateSignedUrl(bucket: string, storagePath: string, agencyId: string): Promise<string> {
  // Scoping check: Enforce that the storage path ALWAYS starts with the agencyId.
  if (!storagePath.startsWith(`${agencyId}/`)) {
    throw new TRPCError({ 
      code: 'FORBIDDEN', 
      message: 'Access denied: Path does not belong to the requested agency scope' 
    });
  }

  const { data, error } = await supabaseAdmin
    .storage
    .from(bucket)
    .createSignedUrl(storagePath, 300); // 5 minutes

  if (error || !data) {
    console.error(`Failed to generate signed URL for ${bucket}/${storagePath}`, error);
    throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: "Failed to generate secure file link" });
  }

  return data.signedUrl;
}

/**
 * Creates a signed URL valid for 60 seconds for quick previews
 */
export async function getSignedPreviewUrl(bucket: string, storagePath: string, agencyId: string): Promise<string> {
  if (!storagePath.startsWith(`${agencyId}/`)) {
    throw new TRPCError({ 
      code: 'FORBIDDEN', 
      message: 'Access denied: Path does not belong to the requested agency scope' 
    });
  }

  const { data, error } = await supabaseAdmin
    .storage
    .from(bucket)
    .createSignedUrl(storagePath, 60); // 60 seconds

  if (error || !data) {
    console.error(`Failed to generate preview URL for ${bucket}/${storagePath}`, error);
    throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: "Failed to generate secure preview link" });
  }

  return data.signedUrl;
}

/**
 * Creates a signed URL for uploading a file directly from the client.
 */
export async function generateSignedUploadUrl(bucket: string, storagePath: string, agencyId: string): Promise<{ signedUrl: string, token: string, path: string }> {
  // Scoping check
  if (!storagePath.startsWith(`${agencyId}/`)) {
    throw new TRPCError({ 
      code: 'FORBIDDEN', 
      message: 'Access denied: Upload path must be scoped to the agency' 
    });
  }

  const { data, error } = await supabaseAdmin
    .storage
    .from(bucket)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    console.error(`Failed to generate upload URL for ${bucket}/${storagePath}`, error);
    throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: "Failed to generate secure upload link" });
  }

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    path: storagePath
  };
}

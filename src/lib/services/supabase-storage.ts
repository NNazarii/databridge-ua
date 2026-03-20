import { createSupabaseAdminClient } from '@/lib/supabase';

const BUCKET = 'reports';
const SIGNED_URL_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Upload a PDF buffer to Supabase Storage under `{userId}/{reportId}.pdf`.
 * Returns a signed URL valid for 7 days.
 */
export async function uploadReportPDF(
  userId:    string,
  reportId:  string,
  pdfBuffer: Uint8Array,
): Promise<string> {
  const supabase = createSupabaseAdminClient();
  const path     = `${userId}/${reportId}.pdf`;
  const blob     = new Blob([pdfBuffer.buffer as ArrayBuffer], { type: 'application/pdf' });

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, {
      contentType: 'application/pdf',
      upsert:      true,
    });

  if (uploadError) {
    console.error('[supabase-storage] Upload failed:', uploadError.message);
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const { data: signedData, error: signedError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL);

  if (signedError || !signedData?.signedUrl) {
    const msg = signedError?.message ?? 'No signed URL returned';
    console.error('[supabase-storage] Signed URL generation failed:', msg);
    throw new Error(`Signed URL generation failed: ${msg}`);
  }

  return signedData.signedUrl;
}

/**
 * Generate a fresh signed download URL for an existing report file.
 * Use this when the stored pdf_url has expired.
 */
export async function getReportDownloadUrl(
  userId:   string,
  reportId: string,
): Promise<string> {
  const supabase = createSupabaseAdminClient();
  const path     = `${userId}/${reportId}.pdf`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL);

  if (error || !data?.signedUrl) {
    const msg = error?.message ?? 'No signed URL returned';
    console.error('[supabase-storage] Signed URL refresh failed:', msg);
    throw new Error(`Signed URL refresh failed: ${msg}`);
  }

  return data.signedUrl;
}

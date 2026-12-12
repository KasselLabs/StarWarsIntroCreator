const SIGNER = 'https://admin.kassellabs.io/api/image-uploads/signed-url';
const MAX_SIZE = 24 * 1024 * 1024;

// The cropper always exports a PNG. Sign the final byte count, not the input file.
export default async function uploadCustomImage(blob, request = window.fetch.bind(window)) {
  if (!blob || blob.type !== 'image/png' || !Number.isSafeInteger(blob.size)
      || blob.size <= 0 || blob.size > MAX_SIZE) {
    throw new Error('The adjusted image must be a PNG of up to 24 MiB.');
  }
  const signer = new URL(SIGNER);
  signer.searchParams.set('contentType', blob.type);
  signer.searchParams.set('contentLength', String(blob.size));
  const signed = await request(signer.href);
  if (!signed.ok) throw new Error('Unable to prepare the image upload.');
  const { uploadURL, publicURL } = await signed.json();
  if (!uploadURL || !publicURL) throw new Error('Missing upload address.');
  const uploaded = await request(uploadURL, {
    method: 'PUT',
    headers: { 'Content-Type': blob.type, 'x-amz-acl': 'public-read' },
    body: blob,
  });
  if (!uploaded.ok) throw new Error('Image upload failed.');
  return publicURL;
}

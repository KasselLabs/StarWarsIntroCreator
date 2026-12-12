import 'babel-polyfill';
import uploadCustomImage from './uploadCustomImage';

const png = { size: 1024, type: 'image/png' };
const publicURL = 'https://storage.example.test/image.png';
const uploadURL = `${publicURL}?temporary=signature`;

describe('custom image uploads', () => {
  it('signs the adjusted PNG size and returns the public URL after the PUT', async () => {
    const request = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ uploadURL, publicURL }) })
      .mockResolvedValueOnce({ ok: true });
    await expect(uploadCustomImage(png, request)).resolves.toBe(publicURL);
    const signer = new URL(request.mock.calls[0][0]);
    expect(signer.origin).toBe('https://admin.kassellabs.io');
    expect(signer.pathname).toBe('/api/image-uploads/signed-url');
    expect(signer.searchParams.get('contentType')).toBe('image/png');
    expect(signer.searchParams.get('contentLength')).toBe('1024');
    expect(request).toHaveBeenLastCalledWith(uploadURL, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png', 'x-amz-acl': 'public-read' },
      body: png,
    });
  });

  it.each([null, { ...png, size: 0 }, { ...png, size: 24 * 1024 * 1024 + 1 }, { ...png, type: 'text/plain' }])(
    'rejects unusable adjusted images before signing',
    async (blob) => {
      const request = jest.fn();
      await expect(uploadCustomImage(blob, request)).rejects.toThrow();
      expect(request).not.toHaveBeenCalled();
    },
  );

  it('keeps upload failures recoverable without returning a broken link', async () => {
    const request = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ uploadURL, publicURL }) })
      .mockResolvedValueOnce({ ok: false });
    await expect(uploadCustomImage(png, request)).rejects.toThrow();
  });
});

// Safari on iPhone asks for a video in pieces and refuses to play one that comes back whole.
// Workers static assets answer a Range request with the full file and 200, so the piece is cut here.
const RANGE = /^bytes=(\d*)-(\d*)$/;

export async function withByteRange(request: Request, response: Response): Promise<Response> {
  const match = RANGE.exec(request.headers.get("Range")?.trim() ?? "");
  if (!match || response.status !== 200 || request.method !== "GET" || (!match[1] && !match[2])) return response;

  const file = await response.arrayBuffer();
  const size = file.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");

  if (start > end) {
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}

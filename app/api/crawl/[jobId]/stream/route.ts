import { NextRequest } from 'next/server';

type RouteParams = { params: Promise<{ jobId: string }> };

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { jobId } = await params;
  const accountId = request.headers.get('x-account-id');
  const apiToken = request.headers.get('x-api-token');

  if (!accountId || !apiToken) {
    return new Response('Missing credentials headers', { status: 400 });
  }

  const encoder = new TextEncoder();
  const cfBase = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/browser-rendering/crawl/${encodeURIComponent(jobId)}?limit=1`;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      const maxAttempts = 120; // 10 minutes at 5s intervals
      const delayMs = 5000;

      for (let i = 0; i < maxAttempts; i++) {
        try {
          const cfResponse = await fetch(cfBase, {
            headers: { 'Authorization': `Bearer ${apiToken}` },
          });

          if (!cfResponse.ok) {
            send('error', { message: `Cloudflare returned ${cfResponse.status}` });
            break;
          }

          const data = await cfResponse.json();
          const result = data.result;

          send('status', {
            status: result.status,
            total: result.total ?? 0,
            finished: result.finished ?? 0,
            browserSecondsUsed: result.browserSecondsUsed ?? 0,
          });

          if (result.status !== 'running') {
            send('done', { status: result.status });
            break;
          }

          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } catch (err) {
          send('error', { message: err instanceof Error ? err.message : 'Poll failed' });
          break;
        }
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

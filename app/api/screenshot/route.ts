import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { url, accountId, apiToken, ...rest } = body;

  if (!url || !accountId || !apiToken) {
    return NextResponse.json(
      { error: 'Missing required fields: url, accountId, apiToken' },
      { status: 400 }
    );
  }

  const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/browser-rendering/screenshot`;

  const cfResponse = await fetch(cfUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url, ...rest }),
  });

  if (!cfResponse.ok) {
    const contentType = cfResponse.headers.get('content-type') ?? '';
    const errorData = contentType.includes('application/json')
      ? await cfResponse.json()
      : { error: await cfResponse.text() };
    return NextResponse.json(errorData, { status: cfResponse.status });
  }

  // Screenshot returns raw PNG binary
  const buffer = await cfResponse.arrayBuffer();
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Disposition': 'inline; filename="screenshot.png"',
    },
  });
}

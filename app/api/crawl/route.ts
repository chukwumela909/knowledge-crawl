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

  const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/browser-rendering/crawl`;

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

  const data = await cfResponse.json();
  // data.result is the job ID string
  return NextResponse.json(data);
}

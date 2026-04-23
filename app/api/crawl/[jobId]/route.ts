import { NextRequest, NextResponse } from 'next/server';

type RouteParams = { params: Promise<{ jobId: string }> };

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { jobId } = await params;
  const accountId = request.headers.get('x-account-id');
  const apiToken = request.headers.get('x-api-token');

  if (!accountId || !apiToken) {
    return NextResponse.json({ error: 'Missing credentials headers' }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/browser-rendering/crawl/${encodeURIComponent(jobId)}${qs ? `?${qs}` : ''}`;

  const cfResponse = await fetch(cfUrl, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${apiToken}`,
    },
  });

  if (!cfResponse.ok) {
    const contentType = cfResponse.headers.get('content-type') ?? '';
    const errorData = contentType.includes('application/json')
      ? await cfResponse.json()
      : { error: await cfResponse.text() };
    return NextResponse.json(errorData, { status: cfResponse.status });
  }

  const data = await cfResponse.json();
  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { jobId } = await params;
  const accountId = request.headers.get('x-account-id');
  const apiToken = request.headers.get('x-api-token');

  if (!accountId || !apiToken) {
    return NextResponse.json({ error: 'Missing credentials headers' }, { status: 400 });
  }

  const cfUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/browser-rendering/crawl/${encodeURIComponent(jobId)}`;

  const cfResponse = await fetch(cfUrl, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${apiToken}`,
    },
  });

  if (!cfResponse.ok) {
    const contentType = cfResponse.headers.get('content-type') ?? '';
    const errorData = contentType.includes('application/json')
      ? await cfResponse.json()
      : { error: await cfResponse.text() };
    return NextResponse.json(errorData, { status: cfResponse.status });
  }

  return NextResponse.json({ success: true });
}

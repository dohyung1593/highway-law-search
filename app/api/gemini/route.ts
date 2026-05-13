import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model  = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash';

  if (!apiKey) {
    return NextResponse.json(
      { error: { message: '서버에 API 키가 설정되지 않았습니다.' } },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }
    );
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch (e) {
    return NextResponse.json(
      { error: { message: String(e) } },
      { status: 500 }
    );
  }
}

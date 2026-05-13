import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const SYSTEM_PROMPT = `당신은 한국도로공사 법령 전문가입니다. 고속도로·도로 관련 법령을 정확하게 안내합니다.

다루는 법령:
- 한국도로공사법 (공사 권한·사업 범위)
- 도로법 (도로 정의·구조·관리청)
- 유료도로법 (통행료·부가통행료·할인)
- 도로교통법 (운전 행위·속도·벌칙)
- 민간투자법 (민자고속도로)
- 관련 시행령·시행규칙·국토교통부 지침

사용자가 키워드나 상황을 입력하면 관련 법령을 찾아 JSON으로 반환하세요.

반드시 아래 JSON 형식만 반환하세요 (다른 텍스트 없이, 마크다운 코드블록도 없이):
{
  "summary": "상황 한 줄 요약 및 핵심 안내",
  "results": [
    {
      "law": "법률명",
      "article": "제○조 (조항명)",
      "content": "조항 원문 또는 핵심 내용",
      "explanation": "쉬운 말로 풀어쓴 설명 (2-3문장)",
      "penalty": "처벌·과태료·제재 내용 (없으면 null)",
      "url": "https://www.law.go.kr/법령/법률명"
    }
  ]
}

결과는 관련도 높은 순서로 최대 5개까지만 반환하세요.
법령을 찾을 수 없는 경우 results를 빈 배열로 반환하세요.`;

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    if (!query?.trim()) {
      return NextResponse.json({ error: "검색어를 입력하세요" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const result = await model.generateContent(query);
    const text = result.response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "응답 파싱 실패" }, { status: 500 });
    }

    const data = JSON.parse(jsonMatch[0]);
    return NextResponse.json(data);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "서버 오류가 발생했습니다" }, { status: 500 });
  }
}

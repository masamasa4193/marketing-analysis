// pages/api/analyze.js
// マーケティング分析を実行するエンドポイント

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { company, industry, strengths, competitors, target, urlContent, frameworks } = req.body;
  if (!company || !industry) return res.status(400).json({ error: "company and industry are required" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "ANTHROPIC_API_KEY not set" });

  const fwNames = {
    "3c": "3C分析（Customer/Company/Competitor）",
    "4p": "4P分析（Product/Price/Place/Promotion）",
    "swot": "SWOT分析",
    "5f": "5Forces分析",
  };
  const requestedFws = (frameworks || []).map((f) => fwNames[f]).filter(Boolean).join("、");

  const prompt = `あなたはプロのマーケティングストラテジストです。
以下のビジネス情報を元に、指定されたフレームワークで詳細な競合分析を行ってください。

# ビジネス情報
- 自社名・サービス名：${company}
- 業種・カテゴリ：${industry}
- 自社の強み・特徴：${strengths || "（未入力）"}
- 主な競合：${competitors || "（未入力）"}
- ターゲット顧客：${target || "（未入力）"}
${urlContent ? `\n# 公式HPから取得した情報\n${urlContent}` : ""}

# 分析するフレームワーク：${requestedFws}

# 出力形式（JSONのみ、マークダウン・説明文不要）
{"company":"会社名","analyses":{"3c":{"customer":"顧客分析200字","company":"自社分析200字","competitor":"競合分析200字"},"4p":{"product":"製品戦略200字","price":"価格戦略200字","place":"流通戦略200字","promotion":"販促戦略200字"},"swot":{"strengths":["強み1","強み2","強み3","強み4"],"weaknesses":["弱み1","弱み2","弱み3"],"opportunities":["機会1","機会2","機会3"],"threats":["脅威1","脅威2","脅威3"]},"5forces":{"rivalry":{"level":"高/中/低","desc":"150字"},"new_entry":{"level":"高/中/低","desc":"150字"},"substitute":{"level":"高/中/低","desc":"150字"},"supplier":{"level":"高/中/低","desc":"150字"},"buyer":{"level":"高/中/低","desc":"150字"}}},"strategy_summary":"総合戦略提言300字"}

選択されていないフレームワークのキーは省略してください。`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 3000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();
    if (data.error) return res.status(500).json({ error: data.error.message });
    if (!data.content?.[0]?.text) return res.status(500).json({ error: "No response text" });

    let raw = data.content[0].text;
    const match = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) raw = match[1];
    raw = raw.trim();
    const start = raw.indexOf("{"), end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1) raw = raw.slice(start, end + 1);

    const json = JSON.parse(raw);
    return res.status(200).json(json);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

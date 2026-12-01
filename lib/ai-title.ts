/** この文字数以下の1行だけの内容は、要約せずそのままタイトルにする */
const SHORT_TITLE_LENGTH = 20;

/** 内容の1行目（空行を除く） */
export function firstLine(text: string) {
  return text.split("\n").map((line) => line.trim()).find((line) => line !== "") ?? "";
}

/** 一覧に表示するタイトルを内容から作る。短い1行はそのまま、それ以外はAIで要約する（失敗時は1行目） */
export async function generateTitle(content: string) {
  const text = content.trim();
  if (!text) return "";
  const fallback = firstLine(text).slice(0, 30);
  if (!text.includes("\n") && text.length <= SHORT_TITLE_LENGTH) return text;
  try {
    const res = await fetch("/api/ai-title", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    return res.ok && typeof data?.title === "string" && data.title ? data.title : fallback;
  } catch (err) {
    console.error("タイトルの自動生成に失敗しました", err);
    return fallback;
  }
}

/* Lino: nghe bé đọc tiếng Anh trong /tieng-anh/ (luyện nói bằng mic).
   POST ?tu=<các từ của bài, cách nhau dấu phẩy>, thân là WAV 16 kHz một kênh (tối đa khoảng 12 giây).
   → { chu: 'những gì máy nghe được' }
   Đoạn ghi âm chỉ đi qua Workers AI để đổi thành chữ, KHÔNG lưu vào KV hay R2.
   Hết lượt AI miễn phí trong ngày hoặc AI lỗi → 503, trang tự chuyển sang bộ nghe
   của trình duyệt hoặc cho bé tự chấm. */
const MO_HINH = '@cf/openai/whisper-large-v3-turbo';
const LON_NHAT = 420 * 1024;

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  /* chỉ nhận từ chính trang web này, để người ngoài không dùng ké lượt AI */
  let goc = '';
  try { goc = new URL(request.headers.get('Origin') || '').host; } catch { }
  if (goc !== url.host) return json({ loi: 'Không cho phép.' }, 403);
  if (!env.AI) return json({ loi: 'Chưa bật AI.' }, 503);
  if (Number(request.headers.get('content-length')) > LON_NHAT) return json({ loi: 'Đoạn ghi âm quá dài.' }, 413);
  const b = new Uint8Array(await request.arrayBuffer());
  if (b.length > LON_NHAT) return json({ loi: 'Đoạn ghi âm quá dài.' }, 413);
  if (b.length < 3000 || String.fromCharCode(...b.slice(0, 4)) !== 'RIFF') return json({ loi: 'Không có tiếng.' }, 400);

  const tu = (url.searchParams.get('tu') || '').replace(/[^A-Za-z' ,-]/g, '').slice(0, 260);
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  try {
    const r = await env.AI.run(MO_HINH, {
      audio: btoa(s), task: 'transcribe', language: 'en', vad_filter: false, condition_on_previous_text: false,
      /* gợi ý là từ của CẢ bài (đã trộn), không nói đáp án là từ nào: máy đỡ nghe nhầm từ ngắn mà vẫn phân biệt được đọc sai */
      initial_prompt: tu ? 'Words from the English lesson: ' + tu + '.' : 'A child reads a simple English sentence aloud.'
    });
    return json({ chu: String((r && r.text) || '').trim().slice(0, 400) });
  } catch (e) {
    return json({ loi: 'AI đang bận.' }, 503);
  }
}

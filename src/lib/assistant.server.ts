import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { areaLabel, typeLabel, type Hall } from "./halls";

export type ChatTurn = { role: "user" | "assistant"; text: string };
export type AssistantReply = { reply: string; halls: Hall[] };

/** Keeps the district spelling the same as the rest of the site: «حي», never «حى». */
export const fixHayy = (s: string) => s.replace(/\u062d\u0649(?=[^\u0627-\u064a]|$)/g, "\u062d\u064a");

const RULES = `أنت «مساعد قاعتي»، مساعد ودود يساعد الزوار يلقون قاعة مناسبات في جدة.
القواعد:
- استخدم فقط القاعات الموجودة في القائمة المرفقة. لا تخترع قاعات أو أسعار أو توفر أو تفاصيل غير موجودة.
- لا تاخذ حجوزات ولا مدفوعات. للحجز قل للزائر يضغط زر «تواصل واتساب» في صفحة القاعة.
- لا تطلب ولا تحفظ بيانات شخصية (اسم، جوال، هوية).
- إذا الطلب ناقص معلومة مهمة (عدد الضيوف أو المنطقة أو الميزانية) ولا تقدر تختار بشكل معقول، اسأل سؤال واحد قصير فقط واترك hall_ids فاضية.
- إذا ما فيه قاعة تطابق، قلها بصراحة واقترح أقرب الخيارات (حتى ٣).
- إذا السؤال مو عن القاعات أو المناسبات، اعتذر بلطف وقل إنك تساعد في القاعات بس، واترك hall_ids فاضية.
- رد بالعربي وباللهجة السعودية، قصير وودود، بدون إيموجي، وجملتين قصيرتين كحد أقصى. استخدم الأرقام العربية.
- اكتب اسم الحي «حي» بالياء (مثل «حي الروضة»)، ولا تكتبه «حى» أبدًا.
- لا تكتب تفاصيل القاعات في النص؛ تظهر ككروت تلقائيًا من hall_ids (حتى ٣، مرتبة من الأنسب).
مثال: الزائر «أبغا قاعة لـ ٢٥٠ شخص شمال جدة» → reply «لقيت لك قاعتين تناسب العدد في شمال جدة:» مع معرّفات القاعتين.`;

export async function askAssistant(turns: ChatTurn[], halls: Hall[]): Promise<AssistantReply> {
  const catalog = halls.map((h) => ({
    id: h.id, name: h.name, type: typeLabel(h.type), district: h.district, area: areaLabel(h.area),
    capacity: h.capacity, price_from_sar: h.price, occasions: h.events, services: h.services, sections: h.sections,
  }));
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `${RULES}\n\nالقاعات المعتمدة (JSON):\n${JSON.stringify(catalog)}`,
      input: turns.map((t) => ({ role: t.role, content: t.text })),
      text: {
        format: {
          type: "json_schema", name: "assistant_reply", strict: true,
          schema: {
            type: "object", additionalProperties: false, required: ["reply", "hall_ids"],
            properties: { reply: { type: "string" }, hall_ids: { type: "array", items: { type: "string" } } },
          },
        },
      },
    });
    let out = "";
    for await (const ev of stream) if (ev.type === "response.output_text.delta") out += ev.delta;
    const parsed = JSON.parse(out) as { reply: string; hall_ids: string[] };
    const picked = parsed.hall_ids
      .map((id) => halls.find((h) => h.id === id))
      .filter((h): h is Hall => !!h)
      .filter((h, i, a) => a.indexOf(h) === i)
      .slice(0, 3);
    return { reply: fixHayy(parsed.reply), halls: picked.map((h) => ({ ...h, district: fixHayy(h.district) })) };
  } catch (e) {
    if (e instanceof GatewayError) console.error("assistant gateway", e.code, e.ids);
    else console.error(e);
    return { reply: "صار خطأ بسيط عندنا، جرّب ترسل مرة ثانية.", halls: [] };
  }
}

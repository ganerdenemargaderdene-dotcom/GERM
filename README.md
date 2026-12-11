# DeutschWeg — Герман хэл A1 (A1.1 + A1.2)

Duolingo маягийн Герман хэл сурах вэб сайт: 24 бүлэг + давтлагын бүлэг (784 дасгал), бичих даалгавар (24), алдааны давталт, цаг/тоо, шалгалтын симуляц, төлөвлөгөө, Германы тухай асуулт, streak/XP, Bundeswehr-ийн 16 цол × 3 од, админ самбар.

**Технологи:** Next.js 14 + TypeScript + Tailwind · Supabase (Postgres + Auth + RLS) · Vercel. Бүгд үнэгүй түвшинд ажиллана.

---

## Нэвтрэлт хэрхэн ажилладаг вэ

| Үйлдэл | Юу болох |
|---|---|
| Бүртгүүлэх | Сургуулийн имэйл → имэйлд **6 оронтой код** очно → код оруулна → нэр, **өөрийн нууц үг** тохируулна |
| Нэвтрэх | Имэйл + нууц үг. Утас, компьютер, аль ч хөтчөөс. Нэвтэрсэн хэвээр үлдэнэ |
| Нууц үг мартсан | Имэйл → шинэ код → шинэ нууц үг |
| Хамгаалалт | Сургуулийн бус имэйлийг **өгөгдлийн сан** өөрөө хориглоно (зөвхөн дэлгэц дээр биш). Нууц үг шифрлэгдсэн, админ ч харахгүй. Хэрэглэгч бүр зөвхөн өөрийн өгөгдлийг хардаг (Row Level Security). XP-г зөвхөн сервер тооцно |
| Админ | Хэрэглэгч хаах/нээх, админ эрх өгөх, мессежид хариулах, Германы асуулт нэмэх/засах, бичвэр харах, хамгийн их алддаг асуулт, домэйн тохируулах |

---

## Байршуулах (≈30 минут)

### 1. Supabase төсөл
1. https://supabase.com → **New project** (бүс: Singapore эсвэл Tokyo — Монголд ойр).
2. **SQL Editor → New query** → `supabase/schema.sql`-ийг бүтнээр нь хуулж **Run**.
3. Дахин New query → `supabase/seed_trivia.sql` → **Run** (Германы 20 асуулт).
4. **Сургуулийн домэйн:** анхдагч нь `num.edu.mn` (дэд домэйн ч орно: `stud.num.edu.mn`). Өөр бол:
   ```sql
   update public.app_settings set allowed_domains = array['num.edu.mn'];
   ```
   (Дараа нь админ самбарын “Тохиргоо”-оос ч өөрчилнө.)

### 2. Имэйлээр код илгээх (заавал)
Supabase-ийн өөрийн имэйл нь цагт 2-хон удаа, зөвхөн багийн гишүүдэд илгээдэг тул **өөрийн SMTP** тохируулна.

**Хамгийн хялбар: Brevo (өдөрт 300 имэйл үнэгүй)**
1. https://www.brevo.com бүртгүүлнэ → **Senders** хэсэгт илгээгч имэйлээ баталгаажуулна.
2. **SMTP & API → SMTP** хэсгээс login, SMTP key авна.
3. Supabase → **Authentication → Emails → SMTP Settings → Enable custom SMTP**:
   - Host `smtp-relay.brevo.com`, Port `587`, Username = Brevo login, Password = SMTP key
   - Sender email = баталгаажуулсан имэйл, Sender name = `DeutschWeg`

(Gmail ашиглах бол: Google хаяг → 2-Step Verification → App passwords → `smtp.gmail.com`, порт `587`.)

4. **Authentication → Emails → Templates**: **Confirm signup** ба **Magic Link** хоёуланд нь
   - Subject: `DeutschWeg — баталгаажуулах код`
   - Body: `supabase/email/code.html`-ийн агуулга (`{{ .Token }}` байх ёстой — энэ нь код)
5. **Authentication → Sign In / Providers → Email**: Email идэвхтэй, **Confirm email** асаалттай. Email OTP Length = **6**, Expiration = **3600**.
6. **Authentication → Rate Limits**: “emails sent per hour”-ийг 100 орчим болгох.

> Outlook (сургуулийн mail) заримдаа эхний имэйлийг **Junk Email** руу хийдэг. Сайт дээр үүнийг сануулсан. Хүмүүс нэг удаа “Not junk” дарвал цаашид Inbox-д ирнэ.

### 3. Vercel-д байршуулах
1. Энэ хавтсыг GitHub дээр шинэ (private) repository болгон оруулна.
2. https://vercel.com → **Add New → Project** → repository-оо сонгоно.
3. **Environment Variables** (Supabase → Project Settings → API):
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon public key
   - (заавал биш) `ANTHROPIC_API_KEY` — бичвэрийг AI багш засна. Байхгүй бол дүрэмд суурилсан шалгалт ажиллана.
   - (заавал биш) `AI_DAILY_LIMIT` = 15
4. **Deploy**. Гарсан хаягийг Supabase → Authentication → URL Configuration → **Site URL**-д оруулна.

### 4. Өөрийгөө админ болгох
Сайтад бүртгүүлсний дараа Supabase SQL Editor-д:
```sql
update public.profiles set role = 'admin' where email = 'таны@num.edu.mn';
```
Дахин нэвтрэхэд цэсэнд **Админ** гарна. Админ эрх нь таны хувийн нууц үгтэй холбоогүй — өгөгдлийн санд хадгалагдсан эрх. Хэрэв хаягаа алдвал Supabase-ээс өөр хаягт эрх өгнө.

---

## Өөрийн компьютер дээр ажиллуулах
```bash
npm install
cp .env.example .env.local   # Supabase утгуудаа оруулна
npm run dev                  # http://localhost:3000
npm run check:content        # агуулгад алдаа байгаа эсэхийг шалгана
```

## Цаашид хөгжүүлэх
- **Асуулт нэмэх:** `src/content/` доторх бүлгийн файлд (`a11_part1.ts`, `a_legacy.ts`, `a12_part2.ts`) жагсаалтын төгсгөлд `M(...)`, `F(...)`, `O(...)`, `A(...)`, `P(...)` нэмнэ. Асуултын id нь текстээс үүсдэг тул хуучин явц хадгалагдана. Дараа нь `npm run check:content`.
- **Бичих даалгавар:** `src/content/writing.ts`.
- **Цол:** `src/lib/ranks.ts` (XP босго).
- **Германы асуулт:** кодгүй — админ самбараас.
- **Өгөгдлийн сангийн өөрчлөлт:** `supabase/schema.sql` нь дахин ажиллуулахад аюулгүй.

## Файлын бүтэц
```
supabase/schema.sql        хүснэгт, RLS, функц (XP, streak, давталт, админ)
supabase/seed_trivia.sql   Германы 20 асуулт
supabase/email/code.html   кодтой имэйлийн загвар
src/content/               24 бүлгийн дүрэм, дасгал, бичих даалгавар
src/components/Player.tsx  хичээлийн тоглогч (5 төрлийн дасгал)
src/app/                   хуудсууд (signup, login, forgot, learn, play, review, write, plan, germany, profile, admin)
src/app/api/feedback       бичвэр шалгах + (заавал биш) AI засвар
```

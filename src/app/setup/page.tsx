export default function Setup() {
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="h1">Тохиргоо дутуу байна</h1>
      <p className="mt-3 text-ink-soft">Сайт Supabase-тэй холбогдоогүй байна. Vercel → Project → Settings → Environment Variables хэсэгт дараах хоёрыг нэмээд дахин Deploy хийнэ үү:</p>
      <pre className="mt-4 overflow-x-auto rounded-2xl bg-ink p-4 text-sm text-white">NEXT_PUBLIC_SUPABASE_URL{'\n'}NEXT_PUBLIC_SUPABASE_ANON_KEY</pre>
      <p className="mt-3 text-sm text-ink-soft">Дэлгэрэнгүйг README.md-ийн 2-р алхмаас харна уу.</p>
    </main>
  );
}

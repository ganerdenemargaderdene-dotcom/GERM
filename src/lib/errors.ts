/** Supabase-ийн алдааг ойлгомжтой монгол мессеж болгоно */
export function mnError(e: unknown): string {
  const raw = (e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : String(e ?? '')).trim();
  const m = raw.toLowerCase();
  if (!raw) return 'Тодорхойгүй алдаа гарлаа. Дахин оролдоно уу.';
  if (m.includes('school_email_required') || m.includes('database error saving new user')) return 'Зөвхөн сургуулийн имэйл хаягаар бүртгүүлэх боломжтой.';
  if (m.includes('invalid login credentials')) return 'Имэйл эсвэл нууц үг буруу байна. Шинээр бүртгүүлж байгаад нууц үгээ тохируулаагүй бол “Нууц үг мартсан” товчийг ашиглана уу.';
  if (m.includes('token has expired') || m.includes('otp_expired') || m.includes('invalid token') || m.includes('expired or is invalid')) return 'Код буруу эсвэл хугацаа нь дууссан байна. Шинэ код авна уу.';
  if (m.includes('signups not allowed') || m.includes('user not found')) return 'Энэ имэйлээр бүртгэл олдсонгүй. Эхлээд бүртгүүлнэ үү.';
  if (m.includes('rate limit') || m.includes('only request this after') || m.includes('too many')) return 'Хэт олон удаа оролдлоо. 1 минут хүлээгээд дахин оролдоно уу.';
  if (m.includes('password should be') || m.includes('weak password') || m.includes('password is too')) return 'Нууц үг хэт энгийн байна. 8+ тэмдэгт, үсэг ба тоо холиорой.';
  if (m.includes('same_password') || m.includes('different from the old')) return 'Шинэ нууц үг хуучнаасаа өөр байх ёстой.';
  if (m.includes('email not confirmed')) return 'Имэйлээ баталгаажуулаагүй байна. Бүртгүүлэх хэсгээс код авна уу.';
  if (m.includes('not_allowed')) return 'Таны эрх хаагдсан байна. Админтай холбогдоно уу.';
  if (m.includes('admin_only')) return 'Зөвхөн админ хийх үйлдэл.';
  if (m.includes('failed to fetch') || m.includes('network')) return 'Интернэт холболтоо шалгаад дахин оролдоно уу.';
  if (m.includes('jwt') || m.includes('session')) return 'Нэвтрэлтийн хугацаа дууссан. Дахин нэвтэрнэ үү.';
  return raw;
}

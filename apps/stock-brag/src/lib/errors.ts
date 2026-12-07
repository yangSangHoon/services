/** Supabase 에러를 사람 말로 */
export function friendlyError(err: unknown): string {
  const e = err as { message?: string; code?: string; status?: number } | null;
  const msg = (e?.message ?? '').toLowerCase();
  const code = e?.code ?? '';

  if (msg.includes('invalid login credentials')) return '이메일 또는 비밀번호가 맞지 않아요.';
  if (msg.includes('email not confirmed')) return '메일함의 인증 링크를 먼저 눌러 주세요.';
  if (msg.includes('already registered') || code === 'user_already_exists') return '이미 가입된 이메일이에요. 로그인해 주세요.';
  if (msg.includes('password should be') || code === 'weak_password') return '비밀번호가 너무 쉬워요. 6자 이상으로 섞어 주세요.';
  if (msg.includes('rate limit') || e?.status === 429) return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.';
  if (msg.includes('unable to validate email') || code === 'email_address_invalid') return '이메일 주소를 다시 확인해 주세요.';
  if (code === '23505') return '이미 누가 쓰고 있는 닉네임이에요.';
  if (code === '23514') return '닉네임은 한글·영문·숫자·_ 로 2~20자예요.';
  if (msg.includes('failed to fetch') || msg.includes('network')) return '인터넷 연결을 확인해 주세요.';
  return '잠시 문제가 생겼어요. 다시 시도해 주세요.';
}

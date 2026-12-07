import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Banner, Button, Field, Headline, IconBack, IconMail, PasswordField, Screen } from '../components/ui';
import { friendlyError } from '../lib/errors';
import { track } from '@lab/core/track';
import { appUrl, supabase } from '../lib/supabase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const emailErr = touched.email && !EMAIL_RE.test(email.trim()) ? '이메일 모양이 조금 이상해요.' : '';
  const pwErr = touched.password && password.length < 6 ? '6자 이상 입력해 주세요.' : '';
  const valid = EMAIL_RE.test(email.trim()) && password.length >= 6;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!valid) return;
    setError('');
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: appUrl() },
    });
    setBusy(false);
    if (error) return setError(friendlyError(error));
    track('stock-brag', 'signup');
    // 이미 가입된 이메일이면 Supabase 는 identities 가 빈 user 를 돌려준다
    if (data.user && data.user.identities?.length === 0) return setError('이미 가입된 이메일이에요. 로그인해 주세요.');
    if (data.session) return nav('/settings/profile', { replace: true });
    setSentTo(email.trim());
  };

  if (sentTo) {
    return (
      <Screen>
        <div className="flex flex-1 flex-col items-center justify-center pb-24 text-center">
          <div className="grid size-16 place-items-center rounded-3xl bg-brand-soft text-brand">
            <IconMail />
          </div>
          <h1 className="mt-6 text-[20px] font-bold tracking-[-0.02em]">메일함을 확인해 주세요</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-sub">
            <b className="font-semibold text-ink">{sentTo}</b>
            으로 인증 링크를 보냈어요.
            <br />
            링크를 누르면 바로 프로필 설정으로 이어져요.
          </p>
        </div>
        <div className="pb-[max(env(safe-area-inset-bottom),20px)]">
          <Button variant="soft" onClick={() => nav('/login', { replace: true })}>
            인증했어요, 로그인하기
          </Button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <Link to="/login" className="-ml-2 mt-2 grid size-10 place-items-center rounded-xl text-ink hover:bg-fill" aria-label="로그인으로 돌아가기">
        <IconBack />
      </Link>
      <Headline
        title={
          <>
            이메일과 비밀번호로
            <br />
            가입할게요
          </>
        }
        sub="닉네임과 사진은 다음 화면에서 정해요."
      />
      <form onSubmit={submit} className="flex flex-1 flex-col gap-5" noValidate>
        <Field
          label="이메일"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="ant@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={emailErr}
        />
        <PasswordField
          label="비밀번호"
          autoComplete="new-password"
          placeholder="6자 이상"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          error={pwErr}
          hint="비밀번호는 암호화되어 저장돼요. 저희도 볼 수 없어요."
        />
        {error && <Banner>{error}</Banner>}
        <div className="mt-2">
          <Button type="submit" loading={busy} disabled={!email || !password}>
            가입하기
          </Button>
        </div>
      </form>
    </Screen>
  );
}

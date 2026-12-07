import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Banner, Button, Field, Headline, PasswordField, Screen } from '../components/ui';
import { friendlyError } from '../lib/errors';
import { supabase } from '../lib/supabase';

export default function Login() {
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setError(friendlyError(error));
    nav(from, { replace: true });
  };

  return (
    <Screen>
      <Headline
        title={
          <>
            개미판에
            <br />
            어서 오세요
          </>
        }
        sub="수익도 손실도 당당하게 자랑하는 곳"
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
          required
        />
        <PasswordField
          label="비밀번호"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <Banner>{error}</Banner>}
        <div className="mt-2 flex flex-col gap-1">
          <Button type="submit" loading={busy} disabled={!email || !password}>
            로그인
          </Button>
          <Link to="/signup" className="flex h-12 items-center justify-center text-[15px] text-sub hover:text-ink">
            처음이에요? <span className="ml-1 font-semibold text-brand-press">이메일로 가입하기</span>
          </Link>
        </div>
      </form>
    </Screen>
  );
}

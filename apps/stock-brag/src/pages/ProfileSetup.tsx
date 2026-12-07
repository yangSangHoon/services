import { useEffect, useRef, useState, type FormEvent } from 'react';
import { track } from '@lab/core/track';
import { useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { Banner, BottomCta, Button, Field, IconBack, IconCamera, IconUser, Screen, Spinner } from '../components/ui';
import { friendlyError } from '../lib/errors';
import { squareWebp } from '../lib/image';
import { supabase } from '../lib/supabase';

const NAME_RE = /^[A-Za-z0-9_가-힣]{2,20}$/;
const BIO_MAX = 160;

type NameState = 'idle' | 'checking' | 'ok' | 'taken' | 'invalid';

export default function ProfileSetup() {
  const nav = useNavigate();
  const { session, profile, refreshProfile } = useAuth();
  const userId = session!.user.id;
  const onboarding = !profile?.username;

  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [avatar, setAvatar] = useState<string | null>(profile?.avatar_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [nameState, setNameState] = useState<NameState>('idle');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // 프로필이 늦게 도착하면 채워 넣기
  useEffect(() => {
    if (!profile) return;
    setUsername((v) => v || profile.username || '');
    setBio((v) => v || profile.bio || '');
    setAvatar((v) => v ?? profile.avatar_url);
  }, [profile]);

  // 닉네임 중복 확인 (입력 멈추고 0.4초 뒤)
  useEffect(() => {
    const name = username.trim();
    if (!name) return setNameState('idle');
    if (!NAME_RE.test(name)) return setNameState('invalid');
    if (name.toLowerCase() === profile?.username?.toLowerCase()) return setNameState('ok');
    setNameState('checking');
    const t = setTimeout(async () => {
      const pattern = name.replace(/[\\%_]/g, (c) => `\\${c}`);
      const { data } = await supabase.from('stock_brag_profiles').select('id').ilike('username', pattern).neq('id', userId).limit(1);
      setNameState(data && data.length > 0 ? 'taken' : 'ok');
    }, 400);
    return () => clearTimeout(t);
  }, [username, profile?.username, userId]);

  const pickAvatar = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('사진 파일만 올릴 수 있어요.');
    setError('');
    setUploading(true);
    try {
      const blob = await squareWebp(file);
      const path = `${userId}/avatar-${Date.now()}.webp`;
      const { error } = await supabase.storage.from('stock-brag-avatars').upload(path, blob, { contentType: 'image/webp', upsert: true });
      if (error) throw error;
      setAvatar(supabase.storage.from('stock-brag-avatars').getPublicUrl(path).data.publicUrl);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (nameState !== 'ok') return;
    setError('');
    setBusy(true);
    const { error } = await supabase
      .from('stock_brag_profiles')
      .update({ username: username.trim(), bio: bio.trim() || null, avatar_url: avatar })
      .eq('id', userId);
    if (error) {
      setBusy(false);
      if (error.code === '23505') setNameState('taken');
      return setError(friendlyError(error));
    }
    if (onboarding) track('stock-brag', 'profile');
    await refreshProfile();
    setBusy(false);
    nav('/', { replace: true });
  };

  const nameMsg = {
    idle: { hint: '한글·영문·숫자·_ 로 2~20자', error: '' },
    checking: { hint: '확인하는 중…', error: '' },
    ok: { hint: '좋은 닉네임이에요!', error: '' },
    taken: { hint: '', error: '이미 누가 쓰고 있어요. 다른 닉네임을 골라 주세요.' },
    invalid: { hint: '', error: '한글·영문·숫자·_ 만, 2~20자로 써 주세요.' },
  }[nameState];

  return (
    <Screen>
      <form onSubmit={submit} className="flex flex-1 flex-col" noValidate>
        {!onboarding && (
          <button type="button" onClick={() => nav(-1)} className="-ml-2 mt-2 grid size-10 place-items-center rounded-xl hover:bg-fill" aria-label="뒤로">
            <IconBack />
          </button>
        )}
        <header className={onboarding ? 'pt-12 pb-8' : 'pt-4 pb-8'}>
          <h1 className="rise text-[26px] leading-[1.35] font-bold tracking-[-0.02em]">
            {onboarding ? (
              <>
                개미판에서 쓸
                <br />
                프로필을 만들어요
              </>
            ) : (
              '프로필 수정'
            )}
          </h1>
          {onboarding && <p className="mt-2 text-[15px] text-sub">닉네임은 나중에도 바꿀 수 있어요.</p>}
        </header>

        <div className="flex justify-center pb-8">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="relative size-24 rounded-full transition-transform duration-150 active:scale-[0.97]"
            aria-label="프로필 사진 바꾸기"
          >
            <span className="grid size-full place-items-center overflow-hidden rounded-full bg-fill text-hint">
              {avatar ? <img src={avatar} alt="" className="size-full object-cover" /> : <IconUser />}
            </span>
            {uploading && (
              <span className="absolute inset-0 grid place-items-center rounded-full bg-black/40 text-white">
                <Spinner />
              </span>
            )}
            <span className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full bg-ink text-white ring-4 ring-white">
              <IconCamera />
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickAvatar(e.target.files?.[0])} />
        </div>

        <div className="flex flex-col gap-6">
          <Field
            label="닉네임"
            prefix="@"
            autoComplete="nickname"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={20}
            placeholder="존버하는개미"
            value={username}
            onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
            hint={nameMsg.hint}
            error={nameMsg.error}
          />
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <label htmlFor="bio" className="text-[13px] font-medium text-ink-2">
                한 줄 소개 <span className="font-normal text-hint">(선택)</span>
              </label>
              <span className={`num text-[12px] ${bio.length > BIO_MAX - 10 ? 'text-danger' : 'text-hint'}`}>
                {bio.length}/{BIO_MAX}
              </span>
            </div>
            <textarea
              id="bio"
              rows={3}
              maxLength={BIO_MAX}
              placeholder="예) 반도체만 3년째 물타는 중"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full resize-none rounded-2xl bg-fill px-4 py-4 text-[17px] leading-relaxed text-ink outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-hint focus:bg-white focus:shadow-[inset_0_0_0_2px_var(--color-brand)]"
            />
          </div>
          {error && <Banner>{error}</Banner>}
        </div>

        <BottomCta>
          <Button type="submit" loading={busy} disabled={nameState !== 'ok' || uploading}>
            {onboarding ? '시작하기' : '저장하기'}
          </Button>
        </BottomCta>
      </form>
    </Screen>
  );
}

import { Link } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { IconUser } from '../components/ui';

const SAMPLE = [
  { name: '삼성전자', qty: 30, avg: 61200, rate: 12.34, pnl: 226_500 },
  { name: '에코프로', qty: 5, avg: 118_400, rate: -8.1, pnl: -47_950 },
];

export default function Home() {
  const { profile, signOut } = useAuth();
  if (!profile) return null;

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[480px] bg-white">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between bg-white/90 px-5 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <span className="text-[20px] font-extrabold tracking-[-0.03em]">개미판</span>
        <button onClick={signOut} className="rounded-lg px-2 py-1 text-[14px] text-sub hover:bg-fill hover:text-ink">
          로그아웃
        </button>
      </header>

      <section className="px-5 pt-4 pb-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-fill text-hint">
            {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="size-full object-cover" /> : <IconUser />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[20px] font-bold tracking-[-0.02em]">@{profile.username}</p>
            <p className="mt-0.5 line-clamp-2 text-[14px] leading-relaxed text-sub">{profile.bio || '아직 소개가 없어요.'}</p>
          </div>
        </div>
        <Link
          to="/settings/profile"
          className="mt-5 flex h-11 items-center justify-center rounded-xl bg-fill text-[15px] font-semibold text-ink-2 transition-colors hover:bg-fill-2"
        >
          프로필 수정
        </Link>
      </section>

      <div className="h-3 bg-fill" aria-hidden />

      <section className="px-5 py-6">
        <h2 className="text-[17px] font-bold">내 보유 종목</h2>
        <p className="mt-1 text-[14px] text-sub">매매 기록을 올리면 이렇게 보여요. 수익도 손실도 똑같이.</p>
        <ul className="mt-4 rounded-2xl bg-fill px-4" aria-label="보유 종목 예시">
          {SAMPLE.map((r) => (
            <li key={r.name} className="flex items-center justify-between py-4 [&+&]:shadow-[inset_0_1px_0_var(--color-fill-2)]">
              <div>
                <p className="text-[15px] font-semibold">{r.name}</p>
                <p className="num mt-0.5 text-[13px] text-sub">
                  {r.qty}주 · 평단 {r.avg.toLocaleString()}원
                </p>
              </div>
              <div className={`num text-right ${r.rate >= 0 ? 'text-up-text' : 'text-brand-press'}`}>
                <p className="text-[15px] font-semibold">
                  {r.rate >= 0 ? '▲' : '▼'} {r.rate >= 0 ? '+' : '−'}
                  {Math.abs(r.rate).toFixed(2)}%
                </p>
                <p className="mt-0.5 text-[13px]">
                  {r.pnl >= 0 ? '+' : '−'}
                  {Math.abs(r.pnl).toLocaleString()}원
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-center text-[12px] text-hint">예시 데이터예요 · 매매 기록과 피드는 곧 열려요</p>
      </section>
    </div>
  );
}

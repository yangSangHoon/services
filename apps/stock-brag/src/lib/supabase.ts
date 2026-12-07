import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && key);

export const supabase = createClient(url || 'http://localhost', key || 'missing', {
  auth: {
    // 메일 인증 링크가 ?code= 로 돌아오게 해서 HashRouter 의 # 과 충돌하지 않게 한다
    flowType: 'pkce',
    // 아이디어 랩 앱들과 같은 도메인·같은 Supabase 프로젝트라, 세션 저장 키를 분리해 서로의 로그인(게스트 포함)을 건드리지 않는다
    storageKey: 'stock-brag-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

/** 메일 인증 후 돌아올 주소 (…/services/stock-brag/) */
export const appUrl = () => `${window.location.origin}${window.location.pathname}`;

export type Profile = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
};

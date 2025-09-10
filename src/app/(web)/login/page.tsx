import { CONFIG } from 'src/config-global';
import { LogInView } from 'src/sections/web/login/login-view';
import { Metadata } from 'next';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { mode?: string };
}): Promise<Metadata> {
  const mode = searchParams.mode === 'signup' ? 'Sign up' : 'Sign in';
  return {
    title: `${mode} | ${CONFIG.appName}`,
  };
}

export default function Page({ searchParams }: { searchParams: { mode?: string } }) {
  const mode = searchParams.mode === 'signup' ? 'signup' : 'login';
  return <LogInView mode={mode} />;
}

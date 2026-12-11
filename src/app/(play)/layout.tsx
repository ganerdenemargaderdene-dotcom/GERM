import { ProfileProvider } from '@/components/ProfileProvider';

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return <ProfileProvider>{children}</ProfileProvider>;
}

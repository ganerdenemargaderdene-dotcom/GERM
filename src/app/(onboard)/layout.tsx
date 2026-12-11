import { ProfileProvider } from '@/components/ProfileProvider';

export default function OnboardLayout({ children }: { children: React.ReactNode }) {
  return <ProfileProvider requireOnboarded={false}>{children}</ProfileProvider>;
}

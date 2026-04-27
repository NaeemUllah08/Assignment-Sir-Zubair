import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { getCurrentUser } from '../utils/localStorageHelper';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const user = getCurrentUser();
    router.replace(user ? '/dashboard' : '/login');
  }, [router]);
  return null;
}

import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { getCurrentUser } from '../utils/localStorageHelper';

export function withAuth(Component) {
  return function AuthenticatedComponent(props) {
    const router = useRouter();

    useEffect(() => {
      const user = getCurrentUser();
      if (!user) {
        router.replace('/login');
      }
    }, [router]);

    const user = typeof window !== 'undefined' ? getCurrentUser() : null;
    if (!user) return null;

    return <Component {...props} />;
  };
}

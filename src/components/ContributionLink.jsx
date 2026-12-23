import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

const shareDestination = '/contribute?share=1#gui-tai-lieu';

export default function ContributionLink({ children, ...props }) {
  const { session, loading, error } = useAuth();

  return <Link
    {...props}
    to={session || loading || error ? shareDestination : '/auth/login'}
    state={{ from: shareDestination }}
    aria-haspopup="dialog"
    aria-disabled={loading || undefined}
    onClick={(event) => { if (loading) event.preventDefault(); }}
  >{children}</Link>;
}

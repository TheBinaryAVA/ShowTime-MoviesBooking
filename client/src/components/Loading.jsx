import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// Used as a landing screen after Stripe payment; waits a few seconds for the
// webhook to mark the booking as paid, then redirects to `nextUrl`.
const Loading = ({ to }) => {
  const { nextUrl } = useParams();
  const navigate = useNavigate();
  const target = to || nextUrl;

  useEffect(() => {
    if (!target) return;
    const timeout = setTimeout(() => navigate('/' + target), 8000);
    return () => clearTimeout(timeout);
  }, [target]);

  return (
    <div className="flex justify-center items-center h-[80vh]">
      <div className="animate-spin rounded-full h-14 w-14 border-2 border-t-primary"></div>
    </div>
  );
};
export default Loading;

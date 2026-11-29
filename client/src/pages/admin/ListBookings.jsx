import { useEffect, useState } from 'react';
import Title from '../../components/admin/Title';
import Loading from '../../components/Loading';
import dateFormat from '../../lib/dateFormat';
import { useAppContext } from '../../context/AppContext';

const ListBookings = () => {
  const currency = import.meta.env.VITE_CURRENCY;
  const { axios, getToken, user } = useAppContext();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data } = await axios.get('/api/admin/all-bookings', {
          headers: { Authorization: `Bearer ${await getToken()}` },
        });
        if (data.success) setBookings(data.bookings);
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    })();
  }, [user]);

  if (loading) return <Loading />;

  return (
    <>
      <Title text1="List" text2="Bookings" />
      <div className="max-w-4xl mt-6 overflow-x-auto">
        <table className="w-full border-collapse rounded-md overflow-hidden text-nowrap">
          <thead>
            <tr className="bg-primary/20 text-left text-white">
              <th className="p-2 font-medium pl-5">User Name</th>
              <th className="p-2 font-medium">Movie Name</th>
              <th className="p-2 font-medium">Show Time</th>
              <th className="p-2 font-medium">Seats</th>
              <th className="p-2 font-medium">Amount</th>
              <th className="p-2 font-medium">Paid</th>
            </tr>
          </thead>
          <tbody className="text-sm font-light">
            {bookings.map((item) => (
              <tr key={item._id} className="border-b border-primary/20 bg-primary/5 even:bg-primary/10">
                <td className="p-2 min-w-45 pl-5">{item.user?.name}</td>
                <td className="p-2">{item.show?.movie?.title}</td>
                <td className="p-2">{item.show && dateFormat(item.show.showDateTime)}</td>
                <td className="p-2">{item.bookedSeats.join(', ')}</td>
                <td className="p-2">
                  {currency} {item.amount}
                </td>
                <td className="p-2">{item.isPaid ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
export default ListBookings;

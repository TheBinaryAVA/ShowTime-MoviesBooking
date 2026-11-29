import { useEffect, useState } from 'react';
import ReactPlayer from 'react-player';
import { PlayCircleIcon } from 'lucide-react';
import BlurCircle from './BlurCircle';
import { useAppContext } from '../context/AppContext';

const getYouTubeId = (url = '') => {
  const m = url.match(/[?&]v=([^&]+)/);
  return m ? m[1] : '';
};

const TrailersSection = () => {
  const { shows, image_base_url } = useAppContext();
  const trailers = shows.filter((s) => s.trailer);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    if (!current && trailers.length) setCurrent(trailers[0]);
  }, [shows]);

  if (!trailers.length || !current) return null;

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-44 py-20 overflow-hidden">
      <p className="text-gray-300 font-medium text-lg max-w-[960px] mx-auto">Trailers</p>
      <div className="relative mt-6">
        <BlurCircle top="-100px" right="-100px" />
        <ReactPlayer url={current.trailer} controls={false} className="mx-auto max-w-full" width="960px" height="540px" />
      </div>

      <div className="group grid grid-cols-4 gap-4 md:gap-8 mt-8 max-w-3xl mx-auto">
        {trailers.slice(0, 4).map((t) => (
          <div
            key={t._id}
            onClick={() => setCurrent(t)}
            className="relative group-hover:not-hover:opacity-50 hover:-translate-y-1 duration-300 transition max-md:h-60 md:max-h-60 cursor-pointer"
          >
            <img
              src={`https://img.youtube.com/vi/${getYouTubeId(t.trailer)}/maxresdefault.jpg`}
              onError={(e) => (e.currentTarget.src = image_base_url + t.backdrop_path)}
              alt={t.title}
              className="rounded-lg w-full h-full object-cover brightness-75"
            />
            <PlayCircleIcon
              strokeWidth={1.6}
              className="absolute top-1/2 left-1/2 w-5 md:w-8 h-5 md:h-12 transform -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
export default TrailersSection;

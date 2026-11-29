import axios from 'axios';
import Movie from '../models/Movie.js';
import Show from '../models/Show.js';
import { inngest } from '../inngest/index.js';

const tmdb = (path) =>
  axios.get(`https://api.themoviedb.org/3${path}`, {
    headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` },
  });

// API to get now playing movies from TMDB (admin only)
export const getNowPlayingMovies = async (req, res) => {
  try {
    const { data } = await tmdb('/movie/now_playing');
    res.json({ success: true, movies: data.results });
  } catch (error) {
    console.error(error.message);
    res.json({ success: false, message: error.message });
  }
};

// API to add a new show (admin only)
export const addShow = async (req, res) => {
  try {
    const { movieId, showsInput, showPrice } = req.body;
    let movie = await Movie.findById(movieId);

    if (!movie) {
      const [details, credits, videos] = await Promise.all([
        tmdb(`/movie/${movieId}`),
        tmdb(`/movie/${movieId}/credits`),
        tmdb(`/movie/${movieId}/videos`),
      ]);
      const m = details.data;
      const yt = videos.data.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer');

      movie = await Movie.create({
        _id: movieId,
        title: m.title,
        overview: m.overview,
        poster_path: m.poster_path,
        backdrop_path: m.backdrop_path,
        genres: m.genres,
        casts: credits.data.cast,
        release_date: m.release_date,
        original_language: m.original_language,
        tagline: m.tagline || '',
        vote_average: m.vote_average,
        runtime: m.runtime,
        trailer: yt ? `https://www.youtube.com/watch?v=${yt.key}` : '',
      });
    }

    const showsToCreate = [];
    showsInput.forEach((show) => {
      const showDate = show.date;
      show.time.forEach((time) => {
        showsToCreate.push({
          movie: movieId,
          showDateTime: new Date(`${showDate}T${time}`),
          showPrice,
          occupiedSeats: {},
        });
      });
    });
    if (showsToCreate.length > 0) await Show.insertMany(showsToCreate);

    // Notify all users via Inngest (email)
    await inngest.send({ name: 'app/show.added', data: { movieTitle: movie.title } });

    res.json({ success: true, message: 'Show Added successfully.' });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get all upcoming shows (unique movies)
export const getShows = async (req, res) => {
  try {
    const shows = await Show.find({ showDateTime: { $gte: new Date() } })
      .populate('movie')
      .sort({ showDateTime: 1 });

    const unique = new Map();
    shows.forEach((s) => unique.set(s.movie._id, s.movie));
    res.json({ success: true, shows: Array.from(unique.values()) });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get a single movie with its upcoming show date/times
export const getShow = async (req, res) => {
  try {
    const { movieId } = req.params;
    const shows = await Show.find({ movie: movieId, showDateTime: { $gte: new Date() } }).sort({
      showDateTime: 1,
    });
    const movie = await Movie.findById(movieId);
    const dateTime = {};
    shows.forEach((show) => {
      const date = show.showDateTime.toISOString().split('T')[0];
      if (!dateTime[date]) dateTime[date] = [];
      dateTime[date].push({ time: show.showDateTime, showId: show._id });
    });
    res.json({ success: true, movie, dateTime });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

import React, {useEffect, useState} from 'react'
import {BrowserRouter as Router, Switch, Route, Link} from 'react-router-dom'

const API_KEY = 'YOUR_API_KEY'
const BASE = 'https://api.themoviedb.org/3'
const IMG = 'https://image.tmdb.org/t/p/w500'

async function getData(url) {
  const r = await fetch(url)
  return r.json()
}

function Navbar() {
  const [q, setQ] = useState('')
  return (
    <nav style={styles.nav}>
      <h1 style={{margin: 0}}>
        <Link to="/" style={styles.logo}>
          movieDB
        </Link>
      </h1>
      <div style={styles.links}>
        <Link to="/">Popular</Link>
        <Link to="/top-rated">Top Rated</Link>
        <Link to="/upcoming">Upcoming</Link>
      </div>
      <div>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search movies"
        />
        <button
          onClick={() =>
            (window.location.hash = '#/search?q=' + encodeURIComponent(q))
          }
        >
          Search
        </button>
      </div>
    </nav>
  )
}

function Card({m}) {
  return (
    <div style={styles.card}>
      <img
        alt={m.title}
        src={m.poster_path ? IMG + m.poster_path : ''}
        style={styles.img}
      />
      <h3>{m.title}</h3>
      <p> {m.vote_average}</p>
      <Link to={'/movie/' + m.id}>
        <button>View Details</button>
      </Link>
    </div>
  )
}

function GridPage({endpoint}) {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  useEffect(() => {
    getData(
      `${BASE}${endpoint}?api_key=${API_KEY}&language=en-US&page=${page}`,
    ).then(d => setItems(d.results || []))
  }, [endpoint, page])
  return (
    <div>
      <div style={styles.grid}>
        {items.map(m => (
          <Card key={m.id} m={m} />
        ))}
      </div>
      <Pager page={page} setPage={setPage} />
    </div>
  )
}

function SearchPage() {
  const loc = useLocation()
  const query = new URLSearchParams(loc.search).get('q') || ''
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  useEffect(() => {
    if (query)
      getData(
        `${BASE}/search/movie?api_key=${API_KEY}&language=en-US&query=${query}&page=${page}`,
      ).then(d => setItems(d.results || []))
  }, [query, page])
  return (
    <div>
      <h2>Results for {query}</h2>
      <div style={styles.grid}>
        {items.map(m => (
          <Card key={m.id} m={m} />
        ))}
      </div>
      <Pager page={page} setPage={setPage} />
    </div>
  )
}

function Pager({page, setPage}) {
  return (
    <div style={styles.pager}>
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>
        Prev
      </button>
      <span>{page}</span>
      <button onClick={() => setPage(page + 1)}>Next</button>
    </div>
  )
}

function MovieDetails() {
  const {id} = useParams()
  const [movie, setMovie] = useState(null)
  const [cast, setCast] = useState([])
  useEffect(() => {
    getData(`${BASE}/movie/${id}?api_key=${API_KEY}&language=en-US`).then(
      setMovie,
    )
    getData(
      `${BASE}/movie/${id}/credits?api_key=${API_KEY}&language=en-US`,
    ).then(d => setCast(d.cast || []))
  }, [id])
  if (!movie) return <p>Loading...</p>
  return (
    <div style={{padding: '20px'}}>
      <div style={styles.details}>
        <img
          alt={movie.title}
          src={movie.poster_path ? IMG + movie.poster_path : ''}
          style={styles.detailImg}
        />
        <div>
          <h1>{movie.title}</h1>
          <p> {movie.vote_average}</p>
          <p>{movie.runtime} mins</p>
          <p>{movie.release_date}</p>
          <p>{movie.genres?.map(g => g.name).join(', ')}</p>
          <p>{movie.overview}</p>
        </div>
      </div>
      <h2>Cast</h2>
      <div style={styles.grid}>
        {cast.map(c => (
          <div key={c.cast_id || c.credit_id} style={styles.card}>
            <img
              alt={c.original_name}
              src={c.profile_path ? IMG + c.profile_path : ''}
              style={styles.img}
            />
            <h4>{c.original_name}</h4>
            <p>{c.character}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <Navbar />
      <div style={{padding: '20px'}}>
        <Switch>
          <Route
            exact
            path="/"
            render={() => <GridPage endpoint="/movie/popular" />}
          />
          <Route
            path="/top-rated"
            render={() => <GridPage endpoint="/movie/top_rated" />}
          />
          <Route
            path="/upcoming"
            render={() => <GridPage endpoint="/movie/upcoming" />}
          />
          <Route path="/search" render={() => <SearchPage />} />
          <Route path="/movie/:id" render={() => <MovieDetails />} />
        </Switch>
      </div>
    </Router>
  )
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 20px',
    background: '#111',
    color: '#fff',
    gap: '10px',
    flexWrap: 'wrap',
  },
  logo: {
    color: '#fff',
    fontSize: '24px',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  links: {display: 'flex', gap: '12px'},
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
    gap: '20px',
  },
  card: {
    background: '#f4f4f4',
    padding: '10px',
    borderRadius: '10px',
    textAlign: 'center',
  },
  img: {
    width: '100%',
    height: '260px',
    objectFit: 'cover',
    borderRadius: '10px',
  },
  pager: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
    margin: '20px',
  },
  details: {display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px'},
  detailImg: {width: '100%', borderRadius: '12px'},
}

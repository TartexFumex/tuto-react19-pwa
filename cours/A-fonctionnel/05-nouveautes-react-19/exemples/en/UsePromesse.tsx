import { Component, Suspense, use, useState, type ReactNode } from 'react'

interface Weather {
  city: string
  temperature: number
  sky: string
}

// Fake API: 1 s delay, fails for "Atlantis".
function loadWeather(city: string): Promise<Weather> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (city === 'Atlantis') reject(new Error('City not found 🌊'))
      else resolve({ city, temperature: Math.round(5 + Math.random() * 25), sky: ['☀️', '⛅', '🌧️', '❄️'][Math.floor(Math.random() * 4)] })
    }, 1000),
  )
}

function WeatherCard({ promise }: { promise: Promise<Weather> }) {
  // use() suspends the component until the promise is resolved.
  const weather = use(promise)
  return (
    <p style={{ fontSize: 24 }}>
      {weather.sky} {weather.city}: {weather.temperature} °C
    </p>
  )
}

class ErrorNet extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    return this.state.error ? <p style={{ color: 'crimson' }}>💥 {this.state.error.message}</p> : this.props.children
  }
}

export default function UsePromise() {
  // The promise is created in an event handler and stored in state:
  // so it is not recreated on every render.
  const [promise, setPromise] = useState(() => loadWeather('London'))
  const [city, setCity] = useState('London')

  return (
    <div>
      {['London', 'Paris', 'Dublin', 'Atlantis'].map((v) => (
        <button
          key={v}
          onClick={() => {
            setCity(v)
            setPromise(loadWeather(v))
          }}
          style={{ marginRight: 6, fontWeight: v === city ? 'bold' : undefined }}
        >
          {v}
        </button>
      ))}
      {/* key={city}: we remount the error net when the city changes. */}
      <ErrorNet key={city}>
        <Suspense fallback={<p style={{ fontSize: 24 }}>⏳ Loading the weather…</p>}>
          <WeatherCard promise={promise} />
        </Suspense>
      </ErrorNet>
    </div>
  )
}

// 🧪 Challenges
// 1. Remove <Suspense>: what happens? (The fallback comes from the parent playground, which has its own Suspense!)
// 2. Add a second card showing the weather of another city in parallel.
// 3. ⚠️ Try `<WeatherCard promise={loadWeather('Paris')} />`: why does it loop?

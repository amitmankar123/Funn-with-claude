import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import EnvelopeReveal from '../components/EnvelopeReveal'
import { memberApi } from '../api/endpoints'
import { errorMessage } from '../api/client'

export default function MyCard() {
  const { state } = useLocation()
  const [card, setCard] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    memberApi
      .card()
      .then(setCard)
      .catch((e) => setError({ notFound: e.response?.status === 404, message: errorMessage(e) }))
  }, [])

  return (
    <section className="mx-auto flex max-w-4xl flex-col items-center px-5 pb-10 pt-32 text-center md:px-8">
      {error ? (
        <>
          <h1 className="text-4xl md:text-5xl">{error.notFound ? 'No I-card yet' : "Your I-card didn't load"}</h1>
          <p className="mt-4 max-w-[46ch] text-chuna-dim">
            {error.notFound ? 'Your I-card is issued when you buy a membership.' : error.message}
          </p>
          {error.notFound && <Link to="/plans" className="btn-primary mt-8">Choose a plan</Link>}
        </>
      ) : !card ? (
        <p className="text-chuna-dim">Fetching your I-card…</p>
      ) : (
        <>
          <h1 className="text-4xl md:text-6xl">
            {state?.fresh ? `Welcome to the gym, ${card.memberName.split(' ')[0]}` : 'Your I-card'}
          </h1>
          <p className="mt-4 max-w-[50ch] text-chuna-dim">
            {state?.fresh
              ? 'Your membership is active. Your I-card has arrived, sealed.'
              : 'Show it at the front desk each time you train.'}
          </p>
          <div className="mt-14 w-full">
            <EnvelopeReveal card={card} />
          </div>
        </>
      )}
    </section>
  )
}

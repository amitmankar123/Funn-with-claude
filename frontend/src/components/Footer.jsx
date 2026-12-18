import { Link } from 'react-router-dom'
import FortSkyline from './FortSkyline'
import FlagMark from './FlagMark'
import { GYM_PHONE_LABEL, GYM_PHONE_LINK } from '../utils/gym'

export default function Footer() {
  return (
    <footer className="relative mt-32 bg-[#1F0D09] text-chuna-dim">
      <FortSkyline className="absolute inset-x-0 -top-[119px] h-[120px] w-full" ridgeColor="#2A120D" wallColor="#1F0D09" />

      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <FlagMark className="h-12 w-10" />
              <div>
                <p className="font-display text-2xl text-chuna">Chhatrapati Shivaji Gym</p>
                <p lang="mr" className="text-sm">छत्रपती शिवाजी व्यायामशाळा</p>
              </div>
            </div>
            <p className="mt-6 max-w-[60ch]">
              We are named for Chhatrapati Shivaji Maharaj, who built Swarajya from the forts of the Sahyadri
              with discipline, courage and care for his people. We train the same way: steady work every day,
              respect for everyone on the floor, and strength that serves more than the mirror.
            </p>
            <p className="mt-4 max-w-[60ch]">
              Our floor has free weights and racks, a cardio arena, a mallakhamb pole and a mud-floor
              akhada for wrestling, the traditional Maharashtrian training grounds that came long before
              the modern gym.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-chuna">Visit us</h2>
            <address className="mt-4 not-italic leading-relaxed">
              Plot 17, Shivaji Nagar
              <br />
              Pune, Maharashtra 411005
            </address>
            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt>Mon to Sat</dt>
              <dd className="text-chuna">5:30 am to 10:30 pm</dd>
              <dt>Sunday</dt>
              <dd className="text-chuna">6:00 am to 12:00 pm</dd>
            </dl>
            <p className="mt-5">
              <a href={GYM_PHONE_LINK} className="hover:text-haldi">{GYM_PHONE_LABEL}</a>
              <br />
              <a href="mailto:namaskar@csgym.example" className="hover:text-haldi">namaskar@csgym.example</a>
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl text-chuna">Explore</h2>
            <ul className="mt-4 space-y-2">
              <li><Link to="/programs/bulk" className="hover:text-haldi">Bulking diet</Link></li>
              <li><Link to="/programs/cut" className="hover:text-haldi">Cutting diet</Link></li>
              <li><Link to="/programs/cardio" className="hover:text-haldi">Cardio routines</Link></li>
              <li><Link to="/plans" className="hover:text-haldi">Memberships</Link></li>
              <li><Link to="/login" className="hover:text-haldi">Member login</Link></li>
              <li><Link to="/admin/login" className="hover:text-haldi">Staff login</Link></li>
            </ul>
          </div>
        </div>

        <figure className="mt-16 border-y border-chuna/10 py-10 text-center">
          <blockquote lang="sa" className="font-display text-2xl leading-snug text-haldi md:text-3xl">
            प्रतिपच्चंद्रलेखेव वर्धिष्णुर्विश्ववंदिता ।<br />
            शाहसूनोः शिवस्यैषा मुद्रा भद्राय राजते ॥
          </blockquote>
          <figcaption className="mx-auto mt-5 max-w-[62ch] text-sm">
            The inscription on Shivaji Maharaj's royal seal: like the new moon, it will grow and be honoured
            by the world, and it shines for the good of all. We hold our members to the same idea: grow a
            little every day.
          </figcaption>
        </figure>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-sm md:flex-row">
          <p lang="mr" className="font-display text-lg text-bhagwa">॥ जय भवानी, जय शिवाजी ॥</p>
          <p>© {new Date().getFullYear()} Chhatrapati Shivaji Gym, Pune</p>
        </div>
      </div>
    </footer>
  )
}

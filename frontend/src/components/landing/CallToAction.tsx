import { ArrowRight } from 'lucide-react'
import { Reveal } from './Reveal'

export function CallToAction() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="surface-aurora relative overflow-hidden rounded-[18px] px-6 py-14 text-center sm:px-12 sm:py-16">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#A9DFFF]/40 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#D9C8FF]/45 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#18213B] sm:text-4xl">
                Ready to Build Smarter?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#64748B] sm:text-lg">
                Bring your construction projects, teams, and intelligent
                insights together with BuildWise AI.
              </p>
              <div className="mt-8 flex justify-center">
                <a
                  href="/register"
                  className="bw-btn-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#215DE9] focus-visible:ring-offset-2"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

import { BuildWiseLogo } from './BuildWiseLogo'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-[#E7ECF3] bg-white/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BuildWiseLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#64748B]">
              Intelligent construction project management uniting field
              operations, budgets, materials, documents, and AI insights in one
              modern workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18213B]">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <a href="#platform" className="hover:text-[#215DE9] transition-colors">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#215DE9] transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#ai-capabilities" className="hover:text-[#215DE9] transition-colors">
                    AI Capabilities
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18213B]">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <a href="#how-it-works" className="hover:text-[#215DE9] transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="mailto:contact@buildwise.ai" className="hover:text-[#215DE9] transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18213B]">
                Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <a href="#privacy-policy" className="hover:text-[#215DE9] transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#terms" className="hover:text-[#215DE9] transition-colors">
                    Terms and Conditions
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E7ECF3] pt-6 text-xs text-[#64748B] sm:flex-row">
          <p>&copy; {CURRENT_YEAR} BuildWise AI. All rights reserved.</p>
          <p>Intelligent Construction Project Management</p>
        </div>
      </div>
    </footer>
  )
}

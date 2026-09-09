import Header from '@/features/landing_page/Header'
import Footer from '@/features/landing_page/Footer'
import { PRIVACY_SECTIONS, PRIVACY_LAST_UPDATED } from '@/lib/data/privacy-content'

export default function PrivacyPolicyPage() {
  return (
    <div>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-2xl mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-heading tracking-tight">Privacy Policy</h1>
          <p className="mt-3 text-base text-muted-foreground">Last updated: {PRIVACY_LAST_UPDATED}</p>
        </div>

        <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-16">
          {/* In-page nav — desktop only */}
          <nav aria-label="Privacy policy sections" className="hidden lg:block">
            <ul className="sticky top-24 flex flex-col gap-1 border-l border-border-subtle pl-4">
              {PRIVACY_SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block py-1 text-sm text-muted-foreground hover:text-primary-dark transition-colors duration-150"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <article className="max-w-2xl flex flex-col gap-10">
            {PRIVACY_SECTIONS.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="text-xl font-bold text-heading mb-3">{section.title}</h2>
                <div className="flex flex-col gap-3">
                  {section.paragraphs.map((paragraph, i) => (
                    <p key={i} className="text-base text-body leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.list && (
                  <ul className="mt-3 flex flex-col gap-2">
                    {section.list.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-base text-body leading-relaxed">
                        <span className="mt-2.5 h-1 w-1 rounded-full bg-primary-bright shrink-0" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer />
    </div>
  )
}

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  ShieldCheck,
} from 'lucide-react';
import {
  LandingMotionProvider,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './landing-motion';
import './legal.css';

export type LegalSection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export function LegalDocument({
  badge,
  title,
  lead,
  updatedAt,
  calloutTitle,
  calloutBody,
  sections,
  relatedHref,
  relatedLabel,
  relatedDesc,
}: {
  badge: string;
  title: string;
  lead: string;
  updatedAt: string;
  calloutTitle: string;
  calloutBody: string;
  sections: readonly LegalSection[];
  relatedHref: string;
  relatedLabel: string;
  relatedDesc: string;
}) {
  return (
    <LandingMotionProvider>
      <article className="legal-page">
        <Link href="/" className="legal-back">
          <ArrowLeft size={16} aria-hidden />
          Kembali ke Beranda
        </Link>

        <Reveal as="div" className="legal-header">
          <div className="legal-header-row">
            <span className="topic !mb-0">{badge}</span>
            <span className="legal-updated">
              <Calendar size={14} aria-hidden />
              Diperbarui {updatedAt}
            </span>
          </div>
          <h1>{title}</h1>
          <p className="legal-lead">{lead}</p>

          <div className="legal-callout">
            <ShieldCheck size={22} aria-hidden />
            <div>
              <strong>{calloutTitle}</strong>
              <p>{calloutBody}</p>
            </div>
          </div>
        </Reveal>

        <div className="legal-body">
          <aside className="legal-toc" aria-label="Daftar isi dokumen">
            <p className="legal-toc-title">Daftar isi</p>
            <ol>
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <span className="legal-toc-num">{index + 1}.</span>
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </aside>

          <div>
            <StaggerGroup className="legal-sections">
              {sections.map((section, index) => (
                <StaggerItem
                  key={section.id}
                  className="legal-card"
                >
                  <section id={section.id}>
                    <div className="legal-card-head">
                      <span className="legal-card-num" aria-hidden="true">
                        {index + 1}
                      </span>
                      <h2>{section.title}</h2>
                    </div>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul>
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                </StaggerItem>
              ))}
            </StaggerGroup>

            <Reveal className="legal-switch">
              <div>
                <strong>Dokumen terkait</strong>
                <span>{relatedDesc}</span>
              </div>
              <Link href={relatedHref}>
                {relatedLabel}
                <ArrowUpRight size={16} aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </article>
    </LandingMotionProvider>
  );
}

import {Code2, ExternalLink, HelpCircle, ShieldCheck} from 'lucide-react';
import type {Translations} from '../i18n/translations';

interface DataGuideViewProps {
  t: Translations;
}

const GITHUB_REPO_URL = 'https://github.com/rosonaeldred/nordic_ski_atlas_ch';

export function DataGuideView({t}: DataGuideViewProps) {
  const c = t.guideCards;
  const about = t.aboutCard;

  return (
    <div className="flex-1 overflow-y-auto thin-scroll bg-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* About This Project Card */}
        <section className="bg-white border border-[#CBD5E1] rounded-lg p-5 sm:p-6 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
                {about.title}
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-mono-tabular font-medium bg-[#EFF6FF] text-[#0B5CAD] border border-[#BFDBFE] rounded">
                {about.badge}
              </span>
            </div>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md hover:bg-[#F1F5F9] transition-colors shrink-0"
            >
              <Code2 className="w-3.5 h-3.5 text-[#0B5CAD]" />
              {about.githubButton}
              <ExternalLink className="w-3 h-3 text-[#64748B]" />
            </a>
          </div>
          <p className="text-sm text-[#334155] leading-relaxed">{about.body}</p>
          <p className="flex items-start gap-2 text-xs text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2">
            <ShieldCheck className="w-4 h-4 text-[#0B5CAD] shrink-0 mt-0.5" />
            <span>{about.privacyNote}</span>
          </p>
        </section>

        {/* Quick FAQ */}
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-[#0F172A] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-[#0B5CAD]" />
            {t.faqTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {t.faqItems.map((item) => (
              <div
                key={item.q}
                className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-1.5"
              >
                <h3 className="text-xs font-semibold text-[#0F172A] leading-snug">
                  {item.q}
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Data Sources & Citations */}
        <section className="space-y-3">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
              {t.guideTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] max-w-2xl leading-relaxed">
              {t.guideSubtitle}
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
            {t.guideSources.map((src) => (
              <div
                key={src.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {src.name}
                    </h3>
                    <span className="text-xs text-[#64748B]">· {src.status}</span>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {src.role}
                  </p>
                </div>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0B5CAD] hover:underline shrink-0"
                >
                  {t.visitLink}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Methodology & Caveats */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {c.noSnowTitle}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {c.noSnowBeforeCm}
              <strong>5 cm</strong>
              {c.noSnowAfterCmBeforeStatus}
              <strong className="text-[#B45309]">
                {t.statuses.likely_closed_no_snow}
              </strong>
              {c.noSnowAfterStatusBeforeLinks}
              <strong>{t.officialReport}</strong>
              {c.noSnowLinksJoiner}
              <strong>{t.liveWebcam}</strong>
              {c.noSnowAfterLinks}
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {c.liftTitle}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {c.liftBody}
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {c.schoolsTitle}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {c.schoolsBeforeLink}
              <a
                href="https://www.swiss-ski-school.ch"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0B5CAD] hover:underline"
              >
                swiss-ski-school.ch
              </a>
              {c.schoolsAfterLink}
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {c.infosnowTitle}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {c.infosnowBody}
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-2 md:col-span-2">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {c.hostingTitle}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {c.hostingBody}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

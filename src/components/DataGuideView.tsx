import {ExternalLink} from 'lucide-react';
import type {Translations} from '../i18n/translations';

interface DataGuideViewProps {
  t: Translations;
}

export function DataGuideView({t}: DataGuideViewProps) {
  const c = t.guideCards;

  return (
    <div className="flex-1 overflow-y-auto thin-scroll bg-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            {t.guideTitle}
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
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
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    {src.name}
                  </h2>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        </div>
      </div>
    </div>
  );
}

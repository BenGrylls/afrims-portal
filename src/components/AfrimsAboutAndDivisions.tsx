'use client'
import React from 'react'
import { SafeVideoEmbed } from './SafeVideoEmbed'
import { PdfDocumentViewer } from './PdfDocumentViewer'

const CheckIcon = () => (
  <span className="mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#EBF3FA] text-[#1D63B8]">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  </span>
)

export function AfrimsAboutAndDivisions(props: any) {
  const {
    aboutPages, aboutTab, setAboutTab,
    divTab, setDivTab, cmsDivisions = [],
    cmsExecs = [], execTab, setExecTab,
  } = props

  const activeDiv = cmsDivisions.find((d: any) => d.slug === divTab)
  const currentExecs = cmsExecs.filter((e: any) => e.recordType === 'current')
  const dirExecs = cmsExecs.filter((e: any) => e.recordType === 'directory')

  const histMedia = typeof aboutPages?.history?.mediaAttachment?.uploadedMedia === 'object' ? aboutPages.history.mediaAttachment.uploadedMedia : null
  const structMedia = typeof aboutPages?.structure?.mediaAttachment?.uploadedMedia === 'object' ? aboutPages.structure.mediaAttachment.uploadedMedia : null
  const structPdf = typeof aboutPages?.structure?.pdfDocument === 'object' ? aboutPages.structure.pdfDocument : null
  const cultMedia = typeof aboutPages?.cultureMotto?.mediaAttachment?.uploadedMedia === 'object' ? aboutPages.cultureMotto.mediaAttachment.uploadedMedia : null

  return (
    <>
      {/* Alternating Section 1: Left Visual Card / Right Content & Checkmarks (About AFRIMS) */}
      <section id="about" className="bg-[#F4F7FA] py-16 lg:py-20">
        <div className="container-afrims">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Column: Media / Organization Highlight Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="rounded-xl bg-gradient-to-br from-[#0B2545] to-[#1D63B8] p-6 text-white">
                  <span className="inline-block rounded-full border border-[#C59B27] bg-[#C59B27]/20 px-3 py-1 text-xs font-bold text-[#E5B842]">
                    AFRIMS IDENTITY
                  </span>
                  <h3 className="mt-3 text-xl font-bold leading-snug text-white">
                    สถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    ศูนย์กลางการวิจัยทางการแพทย์ทหารและการตรวจวิเคราะห์ทางห้องปฏิบัติการมาตรฐานสากล สนับสนุนภารกิจกองทัพบกและสาธารณสุขของประเทศ
                  </p>
                </div>

                <div className="mt-4">
                  {aboutTab === 'history' && (
                    <SafeVideoEmbed
                      videoUrl={aboutPages?.history?.mediaAttachment?.externalVideoUrl}
                      uploadedFileUrl={histMedia?.url}
                      mimeType={histMedia?.mimeType}
                    />
                  )}
                  {aboutTab === 'structure' && (
                    <>
                      <SafeVideoEmbed
                        videoUrl={aboutPages?.structure?.mediaAttachment?.externalVideoUrl}
                        uploadedFileUrl={structMedia?.url}
                        mimeType={structMedia?.mimeType}
                      />
                      {structPdf?.url && <PdfDocumentViewer title="โครงสร้างองค์กร" pdfDownloadUrl={structPdf.url} />}
                    </>
                  )}
                  {aboutTab === 'culture' && (
                    <SafeVideoEmbed
                      videoUrl={aboutPages?.cultureMotto?.mediaAttachment?.externalVideoUrl}
                      uploadedFileUrl={cultMedia?.url}
                      mimeType={cultMedia?.mimeType}
                    />
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-[#475569]">
                  <span>จัดการข้อมูล 4 หมวดย่อย</span>
                  <a href="/admin/globals/about-pages" className="font-semibold text-[#1D63B8] hover:underline">
                    แก้ไขใน Admin ↗
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Tabs & Checkmark Bullet Content */}
            <div className="lg:col-span-7">
              <span className="bs-badge bs-badge-blue">ABOUT US</span>
              <h2 className="mt-3 text-2xl font-bold text-[#0B2545] sm:text-3xl">เกี่ยวกับสถาบันวิจัยวิทยาศาสตร์การแพทย์ทหาร</h2>
              <div className="bs-gold-bar" />

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { key: 'history', label: 'ประวัติความเป็นมา' },
                  { key: 'structure', label: 'โครงสร้างองค์กร' },
                  { key: 'vision', label: 'วิสัยทัศน์ & พันธกิจ' },
                  { key: 'culture', label: 'วัฒนธรรมองค์กร & คำขวัญ' },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setAboutTab(t.key)}
                    className={`bs-tab ${aboutTab === t.key ? 'active' : ''}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                {aboutTab === 'history' && (
                  aboutPages?.history?.summary || (Array.isArray(aboutPages?.history?.timeline) && aboutPages.history.timeline.length > 0) ? (
                    <div className="space-y-4">
                      {aboutPages?.history?.summary && (
                        <p className="whitespace-pre-line text-sm leading-relaxed text-[#1E293B]">{aboutPages.history.summary}</p>
                      )}
                      {Array.isArray(aboutPages?.history?.timeline) && aboutPages.history.timeline.length > 0 && (
                        <ul className="space-y-3">
                          {aboutPages.history.timeline.map((item: any, idx: number) => (
                            <li key={idx} className="flex items-start gap-3">
                              <CheckIcon />
                              <div className="text-sm">
                                <strong className="text-[#0B2545]">{item.yearTitle}: </strong>
                                <span className="text-[#475569]">{item.detail}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#475569]">ยังไม่มีข้อมูลประวัติความเป็นมา — สามารถเพิ่มข้อมูลได้ที่เมนู About Pages ในหน้า /admin</p>
                  )
                )}

                {aboutTab === 'structure' && (
                  aboutPages?.structure?.description ? (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#1E293B]">{aboutPages.structure.description}</p>
                  ) : (
                    <p className="text-sm text-[#475569]">ยังไม่มีคำอธิบายโครงสร้างองค์กร — สามารถเพิ่มข้อมูลและไฟล์ PDF ผังองค์กรได้ที่เมนู About Pages ในหน้า /admin</p>
                  )
                )}

                {aboutTab === 'vision' && (
                  aboutPages?.visionMission?.vision || (Array.isArray(aboutPages?.visionMission?.missions) && aboutPages.visionMission.missions.length > 0) ? (
                    <div className="space-y-4">
                      {aboutPages?.visionMission?.vision && (
                        <div className="rounded-xl border-l-4 border-[#C59B27] bg-[#F4F7FA] p-4">
                          <div className="text-xs font-bold uppercase text-[#1D63B8]">วิสัยทัศน์ (Vision)</div>
                          <div className="mt-1 font-semibold text-[#0B2545]">{aboutPages.visionMission.vision}</div>
                        </div>
                      )}
                      {Array.isArray(aboutPages?.visionMission?.missions) && aboutPages.visionMission.missions.length > 0 && (
                        <ul className="space-y-3">
                          {aboutPages.visionMission.missions.map((m: any, idx: number) => (
                            <li key={idx} className="flex items-start gap-3 text-sm text-[#1E293B]">
                              <CheckIcon />
                              <span>{m.itemText}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#475569]">ยังไม่มีข้อมูลวิสัยทัศน์และพันธกิจ — สามารถเพิ่มรายการพันธกิจได้ที่เมนู About Pages ในหน้า /admin</p>
                  )
                )}

                {aboutTab === 'culture' && (
                  aboutPages?.cultureMotto?.motto || aboutPages?.cultureMotto?.detailText ? (
                    <div className="space-y-2">
                      {aboutPages?.cultureMotto?.motto && <h3 className="text-lg font-bold text-[#0B2545]">{aboutPages.cultureMotto.motto}</h3>}
                      {aboutPages?.cultureMotto?.detailText && (
                        <p className="whitespace-pre-line text-sm leading-relaxed text-[#475569]">{aboutPages.cultureMotto.detailText}</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#475569]">ยังไม่มีข้อมูลวัฒนธรรมองค์กรและคำขวัญ — สามารถเพิ่มได้ที่เมนู About Pages ในหน้า /admin</p>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alternating Section 2: Left Content & Checkmarks / Right Visual Card (Divisions) + Executives */}
      <section id="divisions" className="bg-white py-16 lg:py-20">
        <div className="container-afrims">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Column: Division Tabs & Bullet List */}
            <div className="lg:col-span-7">
              <span className="bs-badge bs-badge-gold">INTERNAL DIVISIONS</span>
              <h2 className="mt-3 text-2xl font-bold text-[#0B2545] sm:text-3xl">หน่วยงานภายในสังกัด</h2>
              <div className="bs-gold-bar" />

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { key: 'admin', label: 'กองอำนวยการ' },
                  { key: 'research', label: 'กองวิจัย' },
                  { key: 'analysis', label: 'กองวิเคราะห์' },
                  { key: 'others', label: 'หน่วยงานอื่น ๆ' },
                ].map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setDivTab(d.key)}
                    className={`bs-tab ${divTab === d.key ? 'active' : ''}`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 bg-[#F4F7FA] p-6">
                {activeDiv ? (
                  <div>
                    <h3 className="text-xl font-bold text-[#0B2545]">{activeDiv.title}</h3>
                    {activeDiv.summary && <p className="mt-2 whitespace-pre-line text-sm text-[#475569]">{activeDiv.summary}</p>}
                    {Array.isArray(activeDiv.subUnits) && activeDiv.subUnits.length > 0 && (
                      <ul className="mt-4 space-y-3">
                        {activeDiv.subUnits.map((u: any, idx: number) => (
                          <li key={idx} className="flex items-start gap-3 rounded-xl bg-white p-3.5 shadow-sm">
                            <CheckIcon />
                            <div className="text-sm">
                              <div className="font-bold text-[#0B2545]">{u.unitName}</div>
                              {u.description && <div className="mt-0.5 text-[#475569]">{u.description}</div>}
                              {u.externalUrl && (
                                <a href={u.externalUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs font-semibold text-[#1D63B8] hover:underline">
                                  เปิดลิงก์หน่วยงาน ↗
                                </a>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-[#475569]">
                    ยังไม่มีข้อมูลกองงานนี้ในฐานข้อมูล —{' '}
                    <a href="/admin/collections/divisions" className="font-semibold text-[#1D63B8] hover:underline">
                      + เพิ่มข้อมูลหน่วยงานภายในที่หน้า Admin ↗
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Division Media / Document Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-[#EBF3FA]/60 p-6 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-wider text-[#1D63B8]">DIVISION MEDIA & DOCUMENTS</div>
                <h3 className="mt-1 text-lg font-bold text-[#0B2545]">
                  {activeDiv?.title || 'สื่อและเอกสารแนะนำกองงาน'}
                </h3>
                {activeDiv ? (
                  <div className="mt-4 space-y-4">
                    <SafeVideoEmbed
                      videoUrl={activeDiv.mediaAttachment?.externalVideoUrl}
                      uploadedFileUrl={typeof activeDiv.mediaAttachment?.uploadedMedia === 'object' ? activeDiv.mediaAttachment.uploadedMedia?.url : undefined}
                      mimeType={typeof activeDiv.mediaAttachment?.uploadedMedia === 'object' ? activeDiv.mediaAttachment.uploadedMedia?.mimeType : undefined}
                      title={activeDiv.title}
                    />
                    {typeof activeDiv.pdfDocument === 'object' && activeDiv.pdfDocument?.url && (
                      <PdfDocumentViewer
                        title={activeDiv.title}
                        pdfDownloadUrl={activeDiv.pdfDocument.url}
                        pageImageUrls={activeDiv.renderedPdfPageUrls}
                      />
                    )}
                    {!activeDiv.mediaAttachment?.externalVideoUrl && !activeDiv.mediaAttachment?.uploadedMedia && !activeDiv.pdfDocument && (
                      <p className="text-sm text-[#475569]">สามารถแนบรูปภาพ วิดีโอ หรือไฟล์ PDF ประจำกองงานได้ที่เมนู Divisions ในหน้า /admin</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#475569]">
                    รองรับการแสดงแผนกย่อย รูปภาพ คลิปวิดีโอ และเอกสาร PDF แยกตามทั้ง 4 กองหลักจากฐานข้อมูลจริง
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Executives Sub-section */}
          <div id="executives" className="mt-16 border-t border-slate-200 pt-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="bs-badge bs-badge-blue">EXECUTIVES</span>
                <h2 className="mt-3 text-2xl font-bold text-[#0B2545]">คณะผู้บริหารและทำเนียบผู้บังคับบัญชา</h2>
                <div className="bs-gold-bar" />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setExecTab('current')} className={`bs-tab ${execTab === 'current' ? 'active' : ''}`}>
                  ผู้บังคับบัญชาปัจจุบัน
                </button>
                <button type="button" onClick={() => setExecTab('directory')} className={`bs-tab ${execTab === 'directory' ? 'active' : ''}`}>
                  ทำเนียบผู้บังคับบัญชา
                </button>
              </div>
            </div>

            {execTab === 'current' ? (
              currentExecs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-[#F4F7FA] p-8 text-center text-sm text-[#475569]">
                  ยังไม่มีรายนามผู้บังคับบัญชาปัจจุบัน — <a href="/admin/collections/executives" className="font-semibold text-[#1D63B8] hover:underline">+ เพิ่มรายนามในหน้า Admin ↗</a>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {currentExecs.map((ex: any) => {
                    const photo = typeof ex.mediaAttachment?.uploadedMedia === 'object' ? ex.mediaAttachment.uploadedMedia : null
                    return (
                      <article key={ex.id} className="bs-card bs-card-hover flex items-center gap-4">
                        {photo?.url ? (
                          <img src={photo.url} alt={ex.fullName} className="h-16 w-16 flex-shrink-0 rounded-full border-2 border-[#C59B27] object-cover" />
                        ) : (
                          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full border-2 border-[#C59B27] bg-[#0B2545] font-bold text-[#E5B842]">
                            {ex.orderNumber || 'ผบ.'}
                          </div>
                        )}
                        <div>
                          <span className="bs-badge bs-badge-gold">{ex.position}</span>
                          <h3 className="mt-1.5 text-base font-bold text-[#0B2545]">{ex.fullName}</h3>
                          {ex.termPeriod && <p className="text-xs text-[#475569]">{ex.termPeriod}</p>}
                        </div>
                      </article>
                    )
                  })}
                </div>
              )
            ) : dirExecs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-[#F4F7FA] p-8 text-center text-sm text-[#475569]">
                ยังไม่มีข้อมูลทำเนียบผู้บังคับบัญชา — <a href="/admin/collections/executives" className="font-semibold text-[#1D63B8] hover:underline">+ เพิ่มทำเนียบในหน้า Admin ↗</a>
              </div>
            ) : (
              <div className="bs-table-wrap">
                <table className="bs-table">
                  <thead>
                    <tr>
                      <th>ลำดับ</th>
                      <th>ยศ – ชื่อ – สกุล</th>
                      <th>ตำแหน่ง</th>
                      <th>วาระการดำรงตำแหน่ง</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dirExecs.map((d: any) => (
                      <tr key={d.id}>
                        <td className="font-bold text-[#0B2545]">{d.orderNumber}</td>
                        <td className="font-semibold text-[#1E293B]">{d.fullName}</td>
                        <td>{d.position}</td>
                        <td className="text-[#475569]">{d.termPeriod || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
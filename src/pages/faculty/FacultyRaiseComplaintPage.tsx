import { createTicket } from '../../demo/tickets';
import { AttachmentPicker } from '../../components/shared/AttachmentPicker';
import { demoStore } from '../../demo/session';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';

interface FacultyCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const facultyCategories: FacultyCategory[] = [
  {
    id: 'electrical',
    name: 'High-Voltage & Microgrid Electrical',
    description: 'Sub-panels, transformers, harmonic balancing & lab 3-phase outlets',
    icon: 'electric_bolt',
  },
  {
    id: 'hvac',
    name: 'Cleanroom HVAC, Gas & Climate',
    description: 'HEPA differential pressure, chiller loops, fume hoods & chillers',
    icon: 'ac_unit',
  },
  {
    id: 'it',
    name: 'Research Mesh, Fiber & Server Rack',
    description: 'Top-of-rack switches, 10GbE fiber drop, VLAN 4 & gateway telemetry',
    icon: 'lan',
  },
  {
    id: 'av',
    name: 'Classroom Audiovisual & Smart Podium',
    description: '4K laser arrays, interactive touchboards, audio DSP & floor boxes',
    icon: 'videocam',
  },
];

interface Draft {
  selectedCategory:string; complex:string; suite:string; lab:string; equipmentMarker:string;
  title:string; description:string; urgency:'Standard'|'High'|'Critical';
  hazardousVoltage:boolean; cleanroomGowning:boolean; keycardOverride:boolean; attachments:string[];
}
const draftStore=demoStore<Draft | null>('facultyDraft', null);

export const FacultyRaiseComplaintPage: React.FC = () => {
  const navigate = useNavigate();

  const draft = draftStore.get();
  const [saved, setSaved] = useState(false);
  // Form states
  const [selectedCategory, setSelectedCategory] = useState<string>(draft?.selectedCategory ?? 'electrical');
  const [complex, setComplex] = useState<string>(draft?.complex ?? 'Science Complex');
  const [suite, setSuite] = useState<string>(draft?.suite ?? 'Suite 402 / Floor 4');
  const [lab, setLab] = useState<string>(draft?.lab ?? 'Cleanroom Lab B-12');
  const [equipmentMarker, setEquipmentMarker] = useState<string>(draft?.equipmentMarker ?? 'Sub-Panel Breaker Box DB-4 / Rack 2');
  const [title, setTitle] = useState<string>(draft?.title ?? 'Main Sub-Panel 60A Circuit Breaker Tripping Under Load Tests');
  const [description, setDescription] = useState<string>(draft?.description ?? 
    'Main breaker 40A trips periodically when cooling compressor cycles during 4 kW RF amplifier tests. Server Rack 4 redundant PSU on battery backup.'
  );
  const [urgency, setUrgency] = useState<'Standard' | 'High' | 'Critical'>(draft?.urgency ?? 'Critical');
  const [hazardousVoltage, setHazardousVoltage] = useState(draft?.hazardousVoltage ?? true);
  const [cleanroomGowning, setCleanroomGowning] = useState(draft?.cleanroomGowning ?? true);
  const [keycardOverride, setKeycardOverride] = useState(draft?.keycardOverride ?? true);
  const [accessNote, setAccessNote] = useState('');
  const [attachments, setAttachments] = useState<string[]>(draft?.attachments ?? []);

  const [submittedTicketId, setSubmittedTicketId] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !lab.trim()) return setError('Enter a description and location.');
    const ticketId = createTicket('faculty', {
      title: title.trim(), description: [description.trim(), hazardousVoltage && 'Voltage hazard reported', cleanroomGowning && 'Gowning required', keycardOverride && 'Escort requested', accessNote.trim()].filter(Boolean).join(' · '), files: attachments,
      category: facultyCategories.find(c => c.id === selectedCategory)!.name,
      location: [complex, suite, lab, equipmentMarker].filter(Boolean).join(' · '),
      priority: urgency === 'Standard' ? 'Medium' : urgency,
    });
    if (!ticketId) return setError('Enter a title, description and location.');
    setError('');
    draftStore.set(null);
    setSubmittedTicketId(ticketId);
  };

  return (
    <PortalLayout
      role="faculty"
      activePath="/faculty/raise-complaint"
      onNavigate={(path) => navigate(path)}
      pageTitle="Raise a New Service Ticket"
      breadcrumbs={['CampusConnect', 'Faculty Portal', 'Raise Complaint']}
      userName="Prof. David Vance"
      userSubtitle="Doctoral Research Dir. · ECE"
    >
      <form onChange={() => setSaved(false)} onSubmit={handleSubmit} className="flex flex-col w-full gap-space-lg pb-space-xl max-w-5xl mx-auto animate-fadeIn">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md border-b border-outline-variant/20 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">
                Raise a New Complaint
              </h1>
              <span className="font-mono text-xs font-bold text-brand-blue bg-brand-blue/10 px-2.5 py-0.5 rounded">
                #FAC-8820
              </span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
              Zero-Admin Direct Routing to Facilities Operations & Dedicated Lab Specialists.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon="history"
              type="button"
              onClick={() => navigate('/faculty/my-complaints')}
            >
              View Previous (14)
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon="contact_support"
              type="button"
              onClick={() => alert('Demo duty desk · Extension 4000. No call is placed.')}
            >
              Duty Desk Ext. 4000
            </Button>
          </div>
        </div>

        {/* Level-1 Automation Direct Dispatch Banner */}
        <div className="p-space-md rounded-xl bg-gradient-to-r from-brand-dark via-[#162137] to-[#1e293b] text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center relative shrink-0">
              <span className="material-symbols-outlined text-[20px]">bolt</span>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399] animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-white/10 font-bold text-emerald-300 tracking-wider">
                  FACULTY REQUEST · DEMO
                </span>
              </div>
              <p className="font-label-md text-label-md text-white font-medium mt-0.5">
                A supervisor can assign this request in the demo work orders queue.
              </p>
            </div>
          </div>

          <span className="text-xs text-slate-300 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
            Supervisor: <strong>Marcus Campbell (#SUP-104)</strong>
          </span>
        </div>

        {/* Section 1: Location & Facility Details */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">pin_drop</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              1. Location & Facility Details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Academic Complex
              </label>
              <select
                value={complex}
                onChange={(e) => setComplex(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:ring-2 focus:ring-brand-blue"
              >
                <option>Science Complex</option>
                <option>Gates CS Building</option>
                <option>Engineering Hub</option>
                <option>Central Library & Commons</option>
              </select>
            </div>

            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Suite / Wing / Floor
              </label>
              <input
                type="text"
                value={suite}
                onChange={(e) => setSuite(e.target.value)}
                placeholder="e.g. Suite 402 / Floor 4"
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:ring-2 focus:ring-brand-blue"
                required
              />
            </div>

            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Exact Lab or Room
              </label>
              <input
                type="text"
                value={lab}
                onChange={(e) => setLab(e.target.value)}
                placeholder="e.g. Cleanroom Lab B-12"
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:ring-2 focus:ring-brand-blue"
                required
              />
            </div>

            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Component / Marker Tag
              </label>
              <input
                type="text"
                value={equipmentMarker}
                onChange={(e) => setEquipmentMarker(e.target.value)}
                placeholder="e.g. Breaker box DB-4, Rack 2"
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Complaint Classification & Description */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">tune</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              2. Complaint Classification & Technical Description
            </h2>
          </div>

          {/* 4 Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {facultyCategories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-brand-blue bg-brand-blue/10 shadow-xs ring-2 ring-brand-blue/20'
                      : 'border-outline-variant/30 hover:border-outline-variant bg-surface-container-low/40'
                  }`}
                >
                  <span className={`material-symbols-outlined text-[24px] ${isSelected ? 'text-brand-blue' : 'text-slate-500'}`}>
                    {cat.icon}
                  </span>
                  <div>
                    <span className={`font-label-md text-label-md font-bold ${isSelected ? 'text-brand-blue' : 'text-on-surface'}`}>
                      {cat.name}
                    </span>
                    <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
              Issue Headline / Ticket Summary
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-brand-blue"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-label-sm text-label-sm font-bold text-on-surface block">
                Technical Failure Description
              </label>
              <div className="flex items-center gap-1 text-slate-500 text-xs">
                <span className="material-symbols-outlined text-[16px] cursor-pointer hover:text-on-surface">format_bold</span>
                <span className="material-symbols-outlined text-[16px] cursor-pointer hover:text-on-surface">format_italic</span>
                <span className="material-symbols-outlined text-[16px] cursor-pointer hover:text-on-surface">format_list_bulleted</span>
                <span className="material-symbols-outlined text-[16px] cursor-pointer hover:text-on-surface">code</span>
              </div>
            </div>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:ring-2 focus:ring-brand-blue leading-relaxed font-mono text-xs"
              required
            />
          </div>

          {/* Urgency */}
          <div>
            <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
              Faculty SLA Urgency Level
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['Standard', 'High', 'Critical'] as const).map((u) => {
                const isSelected = urgency === u;
                const colors = {
                  Standard: 'text-brand-blue border-brand-blue/30 bg-blue-50/50',
                  High: 'text-amber-700 border-amber-300 bg-amber-50/50',
                  Critical: 'text-red-700 border-red-300 bg-red-50/50',
                }[u];

                return (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUrgency(u)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? `${colors} ring-2 ring-current font-bold shadow-xs`
                        : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="font-label-md text-label-md">{u} Priority</span>
                    <span className="text-[11px] opacity-80 mt-0.5">
                      {u === 'Critical' ? '< 20m Emergency Dispatch' : u === 'High' ? '< 4 Hours Target' : '< 24 Hours Standard'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 3: Supporting Photos & Technical Evidence */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">biotech</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              3. Supporting Photos & Technical Evidence
            </h2>
          </div>

          <AttachmentPicker faculty={true} add={names => setAttachments(prev => [...new Set([...prev, ...names])])} />
          <div className="flex flex-wrap items-center gap-3">
            {attachments.map((att, idx) => (
              <div
                key={idx}
                className="px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center gap-2 text-xs font-semibold text-on-surface"
              >
                <span className="material-symbols-outlined text-[16px] text-brand-blue">attach_file</span>
                <span>{att}</span>
                <button
                  type="button"
                  onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-red-500 ml-1"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Institutional Service Protocol */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">security</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              4. Institutional Service Protocol & Lab Access
            </h2>
          </div>

          <div className="space-y-2.5 text-xs text-on-surface">
            <label className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-low/50 border border-outline-variant/20 cursor-pointer">
              <input
                type="checkbox"
                checked={hazardousVoltage}
                onChange={(e) => setHazardousVoltage(e.target.checked)}
                className="rounded text-brand-blue"
              />
              <span className="font-medium">Hazardous voltage (3-phase 415V) or exposed busbars present</span>
            </label>

            <label className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-low/50 border border-outline-variant/20 cursor-pointer">
              <input
                type="checkbox"
                checked={cleanroomGowning}
                onChange={(e) => setCleanroomGowning(e.target.checked)}
                className="rounded text-brand-blue"
              />
              <span className="font-medium">Requires cleanroom airlock gowning & ESD footwear clearance</span>
            </label>

            <label className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-container-low/50 border border-outline-variant/20 cursor-pointer">
              <input
                type="checkbox"
                checked={keycardOverride}
                onChange={(e) => setKeycardOverride(e.target.checked)}
                className="rounded text-brand-blue"
              />
              <span className="font-medium">Request escorted access in the demo (no RFID override)</span>
            </label>
          </div>

          <div>
            <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
              Visit instructions · do not enter passcodes
            </label>
            <input
              type="text"
              value={accessNote}
              onChange={(e) => setAccessNote(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface text-xs"
            />
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="ghost"
            type="button"
            onClick={() => navigate('/faculty/my-complaints')}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => {
                draftStore.set({selectedCategory,complex,suite,lab,equipmentMarker,title,description,urgency,hazardousVoltage,cleanroomGowning,keycardOverride,attachments});
                setSaved(true);
              }}
          >
            Save Draft
          </Button>
          <Button
            variant="brand"
            type="submit"
            icon="bolt"
            disabled={!!submittedTicketId}
          >
            Submit & Dispatch Priority Ticket
          </Button>
        </div>
      {saved && <p role="status">Draft saved in this tab. Visit instructions are excluded.</p>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
      </form>

      {/* Confirmation Modal */}
      {submittedTicketId && (
        <Modal
          isOpen={!!submittedTicketId}
          onClose={() => navigate('/faculty/my-complaints')}
          title={submittedTicketId + " submitted"}
          subtitle="Added to the demo queue in this tab"
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => navigate('/faculty/dashboard')}
              >
                Faculty Dashboard
              </Button>
              <Button
                variant="brand"
                icon="arrow_forward"
                onClick={() => navigate('/faculty/my-complaints?ticket=' + encodeURIComponent(submittedTicketId))}
              >
                Track in My Complaints
              </Button>
            </>
          }
        >
          <p className="font-semibold">{title}</p>
          <p>Pending triage · {lab}</p>
          <p className="text-sm text-slate-600">No external dispatch or hardware action was requested.</p>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default FacultyRaiseComplaintPage;

import { createTicket } from '../../demo/tickets';
import { AttachmentPicker } from '../../components/shared/AttachmentPicker';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';

interface CategoryOption {
  id: string;
  name: string;
  icon: string;
}

const categories: CategoryOption[] = [
  { id: 'electrical', name: 'Electrical', icon: 'electric_bolt' },
  { id: 'plumbing', name: 'Plumbing', icon: 'plumbing' },
  { id: 'furniture', name: 'Furniture', icon: 'chair' },
  { id: 'it', name: 'IT & Network', icon: 'router' },
  { id: 'equipment', name: 'Class Equipment', icon: 'videocam' },
  { id: 'housekeeping', name: 'Housekeeping', icon: 'cleaning_services' },
  { id: 'washrooms', name: 'Washrooms', icon: 'wc' },
  { id: 'water', name: 'Drinking Water', icon: 'water_drop' },
];

export const StudentRaiseComplaintPage: React.FC = () => {
  const navigate = useNavigate();

  // Form State
  const [selectedCategory, setSelectedCategory] = useState<string>('electrical');
  const [building, setBuilding] = useState<string>('Science Block B');
  const [floor, setFloor] = useState<string>('Floor 2');
  const [room, setRoom] = useState<string>('Lab B-204');
  const [assetTag, setAssetTag] = useState<string>('Ceiling Fan Switch 2B');
  const [title, setTitle] = useState<string>('Ceiling fan speed regulator sparking and stuck on high');
  const [description, setDescription] = useState<string>(
    'Rotary switch sparks with electrical arcing when rotated past level 3. Burning smell detected in back row.'
  );
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [attachments, setAttachments] = useState<string[]>([]);

  // Submission State
  const [submittedTicketId, setSubmittedTicketId] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room.trim()) return setError('Enter the room or location.');
    const ticketId = createTicket('student', {
      title: title.trim(), description: description.trim(), files: attachments,
      category: categories.find(c => c.id === selectedCategory)!.name,
      location: [building, floor, room, assetTag].filter(Boolean).join(' · '),
      priority: priority,
    });
    if (!ticketId) return setError('Enter a title, description and location.');
    setError('');
    setSubmittedTicketId(ticketId);
  };

  return (
    <PortalLayout
      role="student"
      activePath="/student/raise-complaint"
      onNavigate={(path) => navigate(path)}
      pageTitle="Raise a New Complaint"
      breadcrumbs={['CampusConnect', 'Student Portal', 'Raise Complaint']}
      userName="Harsha Vardhan"
      userSubtitle="B.Tech CS & AI · Cohort '26"
    >
      <form onSubmit={handleSubmit} className="flex flex-col w-full gap-space-lg pb-space-xl max-w-5xl mx-auto animate-fadeIn">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md border-b border-outline-variant/20 pb-4">
          <div>
            <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface">
              Raise a New Complaint
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">
              Report campus infrastructure, classroom, lab, or hostel issues with automated geo-mesh routing.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            icon="arrow_back"
            onClick={() => navigate('/student/my-complaints')}
          >
            My Complaints
          </Button>
        </div>

        {/* Real-time Geo-Routing Telemetry Beacon Banner */}
        <div className="p-space-md rounded-xl bg-gradient-to-r from-brand-dark via-[#162137] to-[#1e293b] text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-cyan/20 text-brand-cyan flex items-center justify-center relative shrink-0">
              <span className="material-symbols-outlined text-[20px]">sensors</span>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-brand-cyan shadow-[0_0_8px_#22D3EE] animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-white/10 font-bold text-brand-cyan tracking-wider">
                  REAL-TIME GEO-ROUTING: ACTIVE
                </span>
                <span className="text-xs text-slate-300">RSSI -54 dBm (Strong)</span>
              </div>
              <p className="font-label-md text-label-md text-white font-medium mt-0.5">
                Simulated beacon: <strong className="text-brand-cyan font-mono">2D Floorprint Telemetry • Node B2-204</strong>
              </p>
            </div>
          </div>

          <span className="text-xs text-slate-300 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
            Auto-assigned to: <strong>Zone B & C Maintenance Squad</strong>
          </span>
        </div>

        {/* Section 1: Category Selector (Grid of 8 Category Pills) */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">category</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              1. Select Issue Category
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all text-left ${
                    isSelected
                      ? 'border-brand-blue bg-brand-blue/10 text-brand-blue font-bold shadow-xs ring-2 ring-brand-blue/20'
                      : 'border-outline-variant/30 hover:border-outline-variant text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className={`material-symbols-outlined text-[22px] ${isSelected ? 'text-brand-blue' : 'text-slate-500'}`}>
                    {cat.icon}
                  </span>
                  <span className="font-label-md text-label-md">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Facility Location Details */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">pin_drop</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              2. Facility Location Details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Academic Block / Complex
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
              >
                <option>Science Block B</option>
                <option>Gates Hall (CS Building)</option>
                <option>Engineering Hub</option>
                <option>Central Library</option>
                <option>Student Hostel Block 3</option>
              </select>
            </div>

            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Floor Level
              </label>
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
              >
                <option>Basement Level</option>
                <option>Ground Floor</option>
                <option>Floor 1</option>
                <option>Floor 2</option>
                <option>Floor 3</option>
              </select>
            </div>

            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Room or Lab Number
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. Lab B-204"
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
                required
              />
            </div>

            <div>
              <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
                Asset / Equipment Tag (Optional)
              </label>
              <input
                type="text"
                value={assetTag}
                onChange={(e) => setAssetTag(e.target.value)}
                placeholder="e.g. Switch 2B, Desk 4"
                className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Complaint Description & Severity */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">description</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              3. Issue Summary & Urgency Matrix
            </h2>
          </div>

          <div>
            <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
              Short Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ceiling fan speed regulator sparking on speed 4"
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue"
              required
            />
          </div>

          <div>
            <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
              Detailed Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact details of failure, abnormal sounds, error codes, and immediate risks..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-brand-blue leading-relaxed"
              required
            />
          </div>

          {/* Urgency Matrix */}
          <div>
            <label className="font-label-sm text-label-sm font-bold text-on-surface block mb-1">
              Urgency / Priority Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['Low', 'Medium', 'High', 'Critical'] as const).map((p) => {
                const isSelected = priority === p;
                const colors = {
                  Low: 'text-emerald-700 border-emerald-200 bg-emerald-50/50',
                  Medium: 'text-brand-blue border-brand-blue/30 bg-blue-50/50',
                  High: 'text-amber-700 border-amber-300 bg-amber-50/50',
                  Critical: 'text-red-700 border-red-300 bg-red-50/50',
                }[p];

                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? `${colors} ring-2 ring-current font-bold shadow-xs`
                        : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="font-label-md text-label-md">{p}</span>
                    <span className="text-[11px] opacity-80 mt-0.5">
                      {p === 'Critical' ? '< 15m Response' : p === 'High' ? '< 30m Response' : '< 2h Response'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 4: Supporting Photos & Technical Evidence */}
        <div className="p-space-lg rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-xs flex flex-col gap-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-blue text-[20px]">add_a_photo</span>
            <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              4. Supporting Photos & Attachments
            </h2>
          </div>

          {/* Upload Area */}
          <AttachmentPicker faculty={false} add={names => setAttachments(prev => [...new Set([...prev, ...names])])} />
          <div className="flex flex-wrap items-center gap-3">
            {attachments.map((att, idx) => (
              <div
                key={idx}
                className="px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center gap-2 text-xs font-semibold text-on-surface"
              >
                <span className="material-symbols-outlined text-[16px] text-brand-blue">image</span>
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

        {/* Section 5: Automated Routing Handshake Preview Card */}
        <div className="p-space-md rounded-xl bg-gradient-to-r from-blue-50/80 to-indigo-50/50 border border-brand-blue/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <span className="font-bold text-brand-blue uppercase tracking-wider text-[11px] block">
              Demo queue
            </span>
            <p className="font-bold text-on-surface text-sm">
              {categories.find(c => c.id === selectedCategory)?.name} · Pending triage
            </p>
            <p className="text-on-surface-variant">
              A supervisor can assign this request in Work Orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-white border border-brand-blue/30 font-bold text-brand-blue shadow-xs">
              Priority · {priority}
            </span>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="ghost"
            type="button"
            onClick={() => navigate('/student/my-complaints')}
          >
            Cancel
          </Button>
          <Button
            variant="brand"
            type="submit"
            icon="send"
            disabled={!!submittedTicketId}
          >
            Submit Complaint Ticket
          </Button>
        </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      </form>

      {/* Confirmation Modal */}
      {submittedTicketId && (
        <Modal
          isOpen={!!submittedTicketId}
          onClose={() => navigate('/student/my-complaints')}
          title={submittedTicketId + " submitted"}
          subtitle="Added to the demo queue in this tab"
          footer={
            <>
              <Button
                variant="outline"
                onClick={() => navigate('/student/dashboard')}
              >
                Go to Dashboard
              </Button>
              <Button
                variant="brand"
                icon="arrow_forward"
                onClick={() => navigate('/student/my-complaints?ticket=' + encodeURIComponent(submittedTicketId))}
              >
                Track in My Complaints
              </Button>
            </>
          }
        >
          <p className="font-semibold">{title}</p>
          <p>Pending triage · {room}</p>
          <p className="text-sm text-slate-600">No external dispatch or hardware action was requested.</p>
        </Modal>
      )}
    </PortalLayout>
  );
};
export default StudentRaiseComplaintPage;

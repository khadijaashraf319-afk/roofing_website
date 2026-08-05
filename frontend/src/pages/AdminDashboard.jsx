import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import {
  LogOut, Mail, Phone, MapPin, Trash2, Edit3, Plus, X, Home,
  MessageSquare, Image, HelpCircle, Loader2, User, ChevronDown, Download, Upload,
  Calendar, StickyNote, Send, Clock, AlertTriangle, Star, Check, XCircle
} from 'lucide-react';
import {
  adminAuth, adminLeads, adminServices, adminFAQs, adminGallery, adminTestimonials, adminUpload, publicApi
} from '../services/api';

const TABS = [
  { id: 'leads', label: 'Leads', icon: Mail },
  { id: 'testimonials', label: 'Reviews', icon: MessageSquare },
  { id: 'services', label: 'Services', icon: Home },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'gallery', label: 'Gallery', icon: Image }
];

const STATUS_OPTIONS = ['new', 'contacted', 'quoted', 'won', 'lost'];
const STATUS_COLORS = {
  new: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  contacted: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  quoted: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  won: 'bg-green-500/20 text-green-400 border-green-500/30',
  lost: 'bg-red-500/20 text-red-400 border-red-500/30'
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('leads');
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [services, setServices] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  // Editing state
  const [editingItem, setEditingItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);

  useEffect(() => {
    // ProtectedAdminRoute has already verified auth; just load data.
    loadAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadAll = async () => {
    setLoading(true);
    try {
      const [l, s, f, g, t] = await Promise.all([
        adminLeads.list(),
        publicApi.getServices(),
        publicApi.getFAQs(),
        publicApi.getGallery(),
        adminTestimonials.list()
      ]);
      setLeads(l); setServices(s); setFaqs(f); setGallery(g); setTestimonials(t);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await adminAuth.logout();
    navigate('/admin/login');
  };

  // ==================== LEADS ====================
  const updateLeadStatus = async (id, newStatus) => {
    try {
      await adminLeads.updateStatus(id, newStatus);
      setLeads(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
      toast.success('Lead updated');
    } catch { toast.error('Update failed'); }
  };

  const deleteLead = async (id) => {
    if (!window.confirm('Delete this lead?')) return;
    try {
      await adminLeads.delete(id);
      setLeads(prev => prev.filter(l => l.id !== id));
      toast.success('Lead deleted');
    } catch { toast.error('Delete failed'); }
  };

  const exportLeadsCsv = async () => {
    try {
      await adminLeads.exportCsv();
      toast.success('CSV downloaded');
    } catch (err) {
      console.error(err);
      toast.error('Export failed');
    }
  };

  const addLeadNote = async (id, text) => {
    try {
      const updated = await adminLeads.addNote(id, text);
      setLeads(prev => prev.map(l => l.id === id ? updated : l));
      toast.success('Note added');
    } catch (err) {
      toast.error('Failed to add note');
    }
  };

  const deleteLeadNote = async (id, noteId) => {
    try {
      const updated = await adminLeads.deleteNote(id, noteId);
      setLeads(prev => prev.map(l => l.id === id ? updated : l));
      toast.success('Note deleted');
    } catch (err) {
      toast.error('Failed to delete note');
    }
  };

  const setLeadNextContact = async (id, value) => {
    try {
      const updated = await adminLeads.setNextContact(id, value || null);
      setLeads(prev => prev.map(l => l.id === id ? updated : l));
      toast.success(value ? 'Next contact scheduled' : 'Next contact cleared');
    } catch (err) {
      toast.error('Failed to update next contact');
    }
  };

  const approveTestimonial = async (id, approved) => {
    try {
      const updated = await adminTestimonials.approve(id, approved);
      setTestimonials(prev => prev.map(t => t.id === id ? updated : t));
      toast.success(approved ? 'Review approved — now live on the site' : 'Review unpublished');
    } catch (err) {
      toast.error('Failed to update approval');
    }
  };

  const pendingReviewsCount = testimonials.filter(t => !t.approved).length;

  // ==================== CRUD Helper ====================
  const openCreateModal = (type) => {
    setModalType(type);
    const templates = {
      services: { title: '', description: '', icon: 'home', order: services.length + 1 },
      faqs: { question: '', answer: '', order: faqs.length + 1 },
      gallery: { title: '', location: '', before: '', after: '', order: gallery.length + 1 },
      testimonials: { name: '', location: '', rating: 5, text: '', date: '', order: testimonials.length + 1, approved: true }
    };
    setEditingItem({ ...templates[type], isNew: true });
    setShowModal(true);
  };

  const openEditModal = (type, item) => {
    setModalType(type);
    setEditingItem({ ...item, isNew: false });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setModalType(null);
  };

  const saveItem = async () => {
    const { isNew, id, ...payload } = editingItem;
    try {
      let saved;
      if (modalType === 'services') {
        saved = isNew ? await adminServices.create(payload) : await adminServices.update(id, payload);
        setServices(prev => isNew ? [...prev, saved] : prev.map(x => x.id === id ? saved : x));
      } else if (modalType === 'faqs') {
        saved = isNew ? await adminFAQs.create(payload) : await adminFAQs.update(id, payload);
        setFaqs(prev => isNew ? [...prev, saved] : prev.map(x => x.id === id ? saved : x));
      } else if (modalType === 'gallery') {
        saved = isNew ? await adminGallery.create(payload) : await adminGallery.update(id, payload);
        setGallery(prev => isNew ? [...prev, saved] : prev.map(x => x.id === id ? saved : x));
      } else if (modalType === 'testimonials') {
        saved = isNew ? await adminTestimonials.create(payload) : await adminTestimonials.update(id, payload);
        setTestimonials(prev => isNew ? [...prev, saved] : prev.map(x => x.id === id ? saved : x));
      }
      toast.success(`${isNew ? 'Created' : 'Updated'} successfully`);
      closeModal();
    } catch (err) {
      console.error(err);
      toast.error('Save failed');
    }
  };

  const deleteItem = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this?')) return;
    try {
      if (type === 'services') { await adminServices.delete(id); setServices(prev => prev.filter(x => x.id !== id)); }
      if (type === 'faqs') { await adminFAQs.delete(id); setFaqs(prev => prev.filter(x => x.id !== id)); }
      if (type === 'gallery') { await adminGallery.delete(id); setGallery(prev => prev.filter(x => x.id !== id)); }
      if (type === 'testimonials') { await adminTestimonials.delete(id); setTestimonials(prev => prev.filter(x => x.id !== id)); }
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  };

  const setField = (field, value) => setEditingItem(prev => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white">
      <Toaster position="top-right" theme="dark" toastOptions={{
        style: { background: '#1A1A1A', border: '1px solid rgba(255, 106, 0, 0.3)', color: 'white' }
      }} />

      {/* Top Bar */}
      <div className="border-b border-white/10 bg-[#0F0F0F] sticky top-0 z-40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">
              <span className="text-[#FF6A00]">Florida</span> Premier Roofing
            </h1>
            <p className="text-white/50 text-xs">Admin Dashboard</p>
          </div>
          <div className="flex items-center space-x-4">
            <a href="/" target="_blank" rel="noreferrer" className="text-white/60 hover:text-[#FF6A00] text-sm transition-colors">
              View Site →
            </a>
            <button
              onClick={handleLogout}
              data-testid="admin-logout-btn"
              className="flex items-center space-x-2 bg-white/5 hover:bg-[#FF6A00] border border-white/10 hover:border-[#FF6A00] px-4 py-2 rounded-lg transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`admin-tab-${tab.id}`}
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-full border transition-all font-medium ${
                  active
                    ? 'bg-[#FF6A00] border-[#FF6A00] text-white shadow-lg shadow-[#FF6A00]/50'
                    : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.id === 'leads' && leads.length > 0 && (
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${active ? 'bg-white/20' : 'bg-[#FF6A00]/20 text-[#FF6A00]'}`}>
                    {leads.length}
                  </span>
                )}
                {tab.id === 'testimonials' && pendingReviewsCount > 0 && (
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-bold ${active ? 'bg-white/20 text-white' : 'bg-red-500/30 text-red-300'}`}>
                    {pendingReviewsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF6A00]" />
          </div>
        ) : (
          <>
            {activeTab === 'leads' && (
              <LeadsTable
                leads={leads}
                updateStatus={updateLeadStatus}
                deleteLead={deleteLead}
                exportCsv={exportLeadsCsv}
                addNote={addLeadNote}
                deleteNote={deleteLeadNote}
                setNextContact={setLeadNextContact}
              />
            )}
            {activeTab === 'testimonials' && (
              <TestimonialsPanel
                items={testimonials}
                onApprove={approveTestimonial}
                onCreate={() => openCreateModal('testimonials')}
                onEdit={(item) => openEditModal('testimonials', item)}
                onDelete={(id) => deleteItem('testimonials', id)}
              />
            )}
            {activeTab === 'services' && (
              <ContentGrid
                items={services}
                type="services"
                onCreate={() => openCreateModal('services')}
                onEdit={(item) => openEditModal('services', item)}
                onDelete={(id) => deleteItem('services', id)}
                renderCard={(item) => (
                  <>
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-white/60 text-sm mt-1 line-clamp-3">{item.description}</p>
                    <p className="text-[#FF6A00] text-xs mt-2">Icon: {item.icon}</p>
                  </>
                )}
              />
            )}
            {activeTab === 'faqs' && (
              <ContentGrid
                items={faqs}
                type="faqs"
                onCreate={() => openCreateModal('faqs')}
                onEdit={(item) => openEditModal('faqs', item)}
                onDelete={(id) => deleteItem('faqs', id)}
                renderCard={(item) => (
                  <>
                    <h3 className="font-bold text-lg">{item.question}</h3>
                    <p className="text-white/60 text-sm mt-2 line-clamp-3">{item.answer}</p>
                  </>
                )}
              />
            )}
            {activeTab === 'gallery' && (
              <ContentGrid
                items={gallery}
                type="gallery"
                onCreate={() => openCreateModal('gallery')}
                onEdit={(item) => openEditModal('gallery', item)}
                onDelete={(id) => deleteItem('gallery', id)}
                renderCard={(item) => (
                  <>
                    <div className="grid grid-cols-2 gap-1 mb-3 -mt-4 -mx-4">
                      <img src={item.before} alt="before" className="h-24 w-full object-cover rounded-tl-xl" />
                      <img src={item.after} alt="after" className="h-24 w-full object-cover rounded-tr-xl" />
                    </div>
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-white/60 text-sm mt-1">{item.location}</p>
                  </>
                )}
              />
            )}
          </>
        )}
      </div>

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {showModal && editingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={closeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-8 w-full max-w-2xl my-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {editingItem.isNew ? 'Create' : 'Edit'} {modalType?.slice(0, -1)}
                </h2>
                <button onClick={closeModal} className="text-white/60 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                {modalType === 'services' && (
                  <>
                    <FormInput label="Title" value={editingItem.title} onChange={(v) => setField('title', v)} />
                    <FormTextarea label="Description" value={editingItem.description} onChange={(v) => setField('description', v)} />
                    <FormInput label="Icon (lucide name)" value={editingItem.icon} onChange={(v) => setField('icon', v)} placeholder="e.g. home, shield-alert" />
                    <FormInput label="Order" type="number" value={editingItem.order} onChange={(v) => setField('order', parseInt(v) || 0)} />
                  </>
                )}
                {modalType === 'faqs' && (
                  <>
                    <FormInput label="Question" value={editingItem.question} onChange={(v) => setField('question', v)} />
                    <FormTextarea label="Answer" value={editingItem.answer} onChange={(v) => setField('answer', v)} />
                    <FormInput label="Order" type="number" value={editingItem.order} onChange={(v) => setField('order', parseInt(v) || 0)} />
                  </>
                )}
                {modalType === 'gallery' && (
                  <>
                    <FormInput label="Title" value={editingItem.title} onChange={(v) => setField('title', v)} />
                    <FormInput label="Location" value={editingItem.location} onChange={(v) => setField('location', v)} />
                    <ImageUploadField label="Before Image" value={editingItem.before} onChange={(v) => setField('before', v)} testIdPrefix="gallery-before" />
                    <ImageUploadField label="After Image" value={editingItem.after} onChange={(v) => setField('after', v)} testIdPrefix="gallery-after" />
                    <FormInput label="Order" type="number" value={editingItem.order} onChange={(v) => setField('order', parseInt(v) || 0)} />
                  </>
                )}
                {modalType === 'testimonials' && (
                  <>
                    <FormInput label="Customer Name" value={editingItem.name} onChange={(v) => setField('name', v)} />
                    <FormInput label="Location" value={editingItem.location} onChange={(v) => setField('location', v)} />
                    <div>
                      <label className="text-white/80 text-sm font-medium mb-2 block">Rating</label>
                      <div className="flex space-x-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setField('rating', star)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star className={`w-8 h-8 transition-colors ${
                              editingItem.rating >= star ? 'fill-[#FF6A00] text-[#FF6A00]' : 'text-white/20'
                            }`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <FormTextarea label="Review Text" value={editingItem.text} onChange={(v) => setField('text', v)} />
                    <FormInput label="Date Label (e.g. '2 weeks ago')" value={editingItem.date} onChange={(v) => setField('date', v)} />
                    <FormInput label="Order" type="number" value={editingItem.order} onChange={(v) => setField('order', parseInt(v) || 0)} />
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="testimonial-approved"
                        checked={!!editingItem.approved}
                        onChange={(e) => setField('approved', e.target.checked)}
                        className="w-5 h-5 accent-[#FF6A00]"
                      />
                      <label htmlFor="testimonial-approved" className="text-white/80 cursor-pointer">
                        Approved (visible on public site)
                      </label>
                    </div>
                  </>
                )}
              </div>

              <div className="flex space-x-3 mt-8">
                <button onClick={closeModal} className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-3 font-medium transition-all">
                  Cancel
                </button>
                <button
                  onClick={saveItem}
                  data-testid="admin-modal-save-btn"
                  className="flex-1 bg-[#FF6A00] hover:bg-[#FF7A10] rounded-xl py-3 font-semibold transition-all shadow-lg shadow-[#FF6A00]/50"
                >
                  {editingItem.isNew ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==================== SUBCOMPONENTS ====================

const LeadsTable = ({ leads, updateStatus, deleteLead, exportCsv, addNote, deleteNote, setNextContact }) => {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Leads ({leads.length})</h2>
        <button
          onClick={exportCsv}
          disabled={leads.length === 0}
          data-testid="admin-export-leads-btn"
          className="flex items-center space-x-2 bg-[#FF6A00] hover:bg-[#FF7A10] disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2.5 rounded-full font-semibold transition-all shadow-lg shadow-[#FF6A00]/50"
        >
          <Download className="w-4 h-4" /><span>Export CSV</span>
        </button>
      </div>
      {leads.length === 0 ? (
        <div className="text-center py-16 bg-white/5 border border-white/10 rounded-2xl">
          <Mail className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/60">No leads yet. They'll appear here as customers submit forms.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              updateStatus={updateStatus}
              deleteLead={deleteLead}
              addNote={addNote}
              deleteNote={deleteNote}
              setNextContact={setNextContact}
            />
          ))}
        </div>
      )}
    </>
  );
};

const LeadCard = ({ lead, updateStatus, deleteLead, addNote, deleteNote, setNextContact }) => {
  const [expanded, setExpanded] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const notes = lead.notes || [];

  // Next-contact date input value (datetime-local expects "YYYY-MM-DDTHH:mm")
  const dateInputValue = lead.next_contact_at
    ? new Date(lead.next_contact_at).toISOString().slice(0, 16)
    : '';

  const isOverdue = lead.next_contact_at && new Date(lead.next_contact_at) < new Date();
  const isSoon = lead.next_contact_at && !isOverdue &&
    (new Date(lead.next_contact_at) - new Date()) < 24 * 60 * 60 * 1000;

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setSubmittingNote(true);
    await addNote(lead.id, newNote.trim());
    setNewNote('');
    setSubmittingNote(false);
  };

  const handleDateChange = (e) => {
    const val = e.target.value;
    // datetime-local returns "YYYY-MM-DDTHH:mm" without tz - convert to full ISO
    const iso = val ? new Date(val).toISOString() : null;
    setNextContact(lead.id, iso);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 border border-white/10 hover:border-[#FF6A00]/30 rounded-2xl p-6 transition-all"
      data-testid={`lead-card-${lead.id}`}
    >
      <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-3 mb-2">
            <User className="w-5 h-5 text-[#FF6A00]" />
            <h3 className="text-xl font-bold">{lead.name}</h3>
            <span className={`px-3 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[lead.status] || STATUS_COLORS.new}`}>
              {lead.status}
            </span>
            {notes.length > 0 && (
              <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium border bg-white/5 border-white/10 text-white/60">
                <StickyNote className="w-3 h-3" />
                <span>{notes.length}</span>
              </span>
            )}
            {lead.next_contact_at && (
              <span className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
                isOverdue ? 'bg-red-500/20 text-red-400 border-red-500/30'
                : isSoon ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              }`}>
                {isOverdue ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                <span>{formatContactDate(lead.next_contact_at)}</span>
              </span>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-2 text-sm text-white/70">
            <a href={`tel:${lead.phone}`} className="flex items-center space-x-2 hover:text-[#FF6A00] transition-colors">
              <Phone className="w-4 h-4" /><span>{lead.phone}</span>
            </a>
            <a href={`mailto:${lead.email}`} className="flex items-center space-x-2 hover:text-[#FF6A00] transition-colors">
              <Mail className="w-4 h-4" /><span className="truncate">{lead.email}</span>
            </a>
            <div className="flex items-center space-x-2 sm:col-span-2">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span>{lead.address}</span>
            </div>
          </div>
          <p className="mt-3 text-white/80 bg-black/30 rounded-lg p-3 border border-white/5">
            <span className="text-[#FF6A00] font-semibold text-xs uppercase">Issue:</span> {lead.issue}
          </p>
          <p className="text-white/40 text-xs mt-2">
            Source: {lead.source} · {new Date(lead.created_at).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-col space-y-2">
          <div className="relative">
            <select
              value={lead.status}
              onChange={(e) => updateStatus(lead.id, e.target.value)}
              data-testid={`lead-status-${lead.id}`}
              className="appearance-none bg-white/5 border border-white/10 rounded-lg pl-4 pr-10 py-2 text-sm cursor-pointer hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
            >
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-white/60" />
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            data-testid={`lead-expand-${lead.id}`}
            className="flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 rounded-lg px-3 py-2 text-sm transition-all"
          >
            <StickyNote className="w-4 h-4" />
            <span>{expanded ? 'Hide' : 'Notes'}</span>
          </button>
          <button
            onClick={() => deleteLead(lead.id)}
            data-testid={`lead-delete-${lead.id}`}
            className="flex items-center justify-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg px-3 py-2 text-sm transition-all"
          >
            <Trash2 className="w-4 h-4" /><span>Delete</span>
          </button>
        </div>
      </div>

      {/* Expanded: Notes + Next Contact */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/10 pt-4 mt-4 space-y-4">
              {/* Next Contact Date */}
              <div>
                <label className="flex items-center space-x-2 text-white/80 text-sm font-semibold mb-2">
                  <Calendar className="w-4 h-4 text-[#FF6A00]" />
                  <span>Next Contact Date</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="datetime-local"
                    value={dateInputValue}
                    onChange={handleDateChange}
                    data-testid={`lead-next-contact-${lead.id}`}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
                  />
                  {lead.next_contact_at && (
                    <button
                      onClick={() => setNextContact(lead.id, null)}
                      data-testid={`lead-clear-next-contact-${lead.id}`}
                      className="text-white/60 hover:text-red-400 text-sm px-3 py-2 border border-white/10 hover:border-red-400/30 rounded-lg transition-all"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="flex items-center space-x-2 text-white/80 text-sm font-semibold mb-2">
                  <StickyNote className="w-4 h-4 text-[#FF6A00]" />
                  <span>Follow-up Notes ({notes.length})</span>
                </label>

                {/* Notes list */}
                {notes.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {[...notes].reverse().map((note) => (
                      <div
                        key={note.id}
                        className="flex items-start justify-between gap-3 bg-black/30 border border-white/5 rounded-lg p-3 group"
                        data-testid={`lead-note-${note.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-white/90 text-sm whitespace-pre-wrap break-words">{note.text}</p>
                          <p className="text-white/40 text-xs mt-1">
                            {new Date(note.created_at).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteNote(lead.id, note.id)}
                          data-testid={`lead-note-delete-${note.id}`}
                          className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all flex-shrink-0"
                          title="Delete note"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new note */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !submittingNote) handleAddNote(); }}
                    placeholder="Add a follow-up note..."
                    data-testid={`lead-note-input-${lead.id}`}
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!newNote.trim() || submittingNote}
                    data-testid={`lead-note-add-${lead.id}`}
                    className="flex items-center justify-center space-x-1 bg-[#FF6A00] hover:bg-[#FF7A10] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 text-sm font-medium transition-all shadow-lg shadow-[#FF6A00]/30"
                  >
                    {submittingNote ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const formatContactDate = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = d - now;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const absHours = Math.abs(diffHours);

  if (diffMs < 0) {
    if (absHours < 24) return `${absHours}h overdue`;
    return `${Math.round(absHours / 24)}d overdue`;
  }
  if (absHours < 1) return 'Due now';
  if (absHours < 24) return `In ${absHours}h`;
  if (absHours < 24 * 7) return `In ${Math.round(absHours / 24)}d`;
  return d.toLocaleDateString();
};

const TestimonialsPanel = ({ items, onApprove, onCreate, onEdit, onDelete }) => {
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'approved'

  const filtered = items.filter((t) => {
    if (filter === 'pending') return !t.approved;
    if (filter === 'approved') return t.approved;
    return true;
  });

  const pendingCount = items.filter((t) => !t.approved).length;

  return (
    <div>
      <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">Reviews ({items.length})</h2>
          {pendingCount > 0 && (
            <span className="text-xs bg-red-500/20 text-red-300 border border-red-500/30 px-2.5 py-1 rounded-full font-semibold">
              {pendingCount} pending
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white/5 border border-white/10 rounded-full p-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'approved', label: 'Approved' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                data-testid={`review-filter-${f.id}`}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  filter === f.id
                    ? 'bg-[#FF6A00] text-white shadow-md shadow-[#FF6A00]/40'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            onClick={onCreate}
            data-testid="admin-create-testimonials-btn"
            className="flex items-center space-x-2 bg-[#FF6A00] hover:bg-[#FF7A10] px-4 py-2 rounded-full font-semibold transition-all shadow-lg shadow-[#FF6A00]/50 text-sm"
          >
            <Plus className="w-4 h-4" /><span>Add</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white/5 border border-white/10 rounded-2xl">
          <MessageSquare className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/60">
            {filter === 'pending' ? 'No pending reviews. All caught up!' :
             filter === 'approved' ? 'No approved reviews yet.' :
             'No reviews yet.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white/5 border rounded-2xl p-6 transition-all ${
                item.approved
                  ? 'border-white/10 hover:border-[#FF6A00]/30'
                  : 'border-yellow-500/40 hover:border-yellow-500/60 bg-yellow-500/5'
              }`}
              data-testid={`testimonial-card-${item.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex space-x-1">
                  {[...Array(item.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FF6A00] text-[#FF6A00]" />
                  ))}
                </div>
                {item.approved ? (
                  <span className="flex items-center space-x-1 text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /><span>Live</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-1 text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full font-semibold">
                    <Clock className="w-3 h-3" /><span>Pending</span>
                  </span>
                )}
              </div>

              <p className="text-white/80 text-sm leading-relaxed mb-4 line-clamp-4">"{item.text}"</p>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 mb-4">
                <div>
                  <div className="font-semibold text-white text-sm">{item.name}</div>
                  <div className="text-white/50 text-xs">{item.location}</div>
                </div>
                {item.date && <div className="text-white/40 text-xs">{item.date}</div>}
              </div>

              <div className="flex gap-2">
                {item.approved ? (
                  <button
                    onClick={() => onApprove(item.id, false)}
                    data-testid={`review-unapprove-${item.id}`}
                    className="flex-1 flex items-center justify-center space-x-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 rounded-lg py-2 text-sm transition-all"
                  >
                    <XCircle className="w-3.5 h-3.5" /><span>Unpublish</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onApprove(item.id, true)}
                    data-testid={`review-approve-${item.id}`}
                    className="flex-1 flex items-center justify-center space-x-1 bg-green-500/15 hover:bg-green-500/25 text-green-400 border border-green-500/30 rounded-lg py-2 text-sm font-semibold transition-all"
                  >
                    <Check className="w-3.5 h-3.5" /><span>Approve</span>
                  </button>
                )}
                <button
                  onClick={() => onEdit(item)}
                  data-testid={`admin-edit-testimonials-${item.id}`}
                  className="flex items-center justify-center bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 rounded-lg px-3 py-2 text-sm transition-all"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  data-testid={`admin-delete-testimonials-${item.id}`}
                  className="flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg px-3 py-2 text-sm transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

const ContentGrid = ({ items, type, onCreate, onEdit, onDelete, renderCard }) => (  <div>
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold capitalize">{type} ({items.length})</h2>
      <button
        onClick={onCreate}
        data-testid={`admin-create-${type}-btn`}
        className="flex items-center space-x-2 bg-[#FF6A00] hover:bg-[#FF7A10] px-5 py-2.5 rounded-full font-semibold transition-all shadow-lg shadow-[#FF6A00]/50"
      >
        <Plus className="w-4 h-4" /><span>Add New</span>
      </button>
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => (
        <div key={item.id} className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#FF6A00]/30 transition-all">
          {renderCard(item)}
          <div className="flex space-x-2 mt-4 pt-3 border-t border-white/10">
            <button
              onClick={() => onEdit(item)}
              data-testid={`admin-edit-${type}-${item.id}`}
              className="flex-1 flex items-center justify-center space-x-1 bg-white/5 hover:bg-[#FF6A00] hover:text-white text-white/70 border border-white/10 rounded-lg py-2 text-sm transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" /><span>Edit</span>
            </button>
            <button
              onClick={() => onDelete(item.id)}
              data-testid={`admin-delete-${type}-${item.id}`}
              className="flex-1 flex items-center justify-center space-x-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg py-2 text-sm transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" /><span>Delete</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const FormInput = ({ label, value, onChange, type = 'text', placeholder = '' }) => (
  <div>
    <label className="text-white/80 text-sm font-medium mb-2 block">{label}</label>
    <input
      type={type}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
    />
  </div>
);

const FormTextarea = ({ label, value, onChange }) => (
  <div>
    <label className="text-white/80 text-sm font-medium mb-2 block">{label}</label>
    <textarea
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      rows={4}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all resize-none"
    />
  </div>
);

const ImageUploadField = ({ label, value, onChange, testIdPrefix = 'image' }) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = React.useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error('File too large. Max size: 8 MB.');
      return;
    }
    setUploading(true);
    try {
      const res = await adminUpload.image(file);
      onChange(res.url);
      toast.success('Image uploaded');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="text-white/80 text-sm font-medium mb-2 block">{label}</label>
      <div className="flex flex-col gap-3">
        {/* Preview */}
        {value ? (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/10">
            <img src={value} alt={label} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange('')}
              data-testid={`${testIdPrefix}-clear-btn`}
              className="absolute top-2 right-2 w-8 h-8 bg-black/70 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-all"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="w-full aspect-video rounded-xl border-2 border-dashed border-white/20 bg-white/5 flex items-center justify-center text-white/40 text-sm">
            No image selected
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            data-testid={`${testIdPrefix}-file-input`}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            data-testid={`${testIdPrefix}-upload-btn`}
            className="flex-1 flex items-center justify-center space-x-2 bg-[#FF6A00]/10 hover:bg-[#FF6A00]/20 text-[#FF6A00] border border-[#FF6A00]/30 rounded-xl py-2.5 font-medium transition-all disabled:opacity-50"
          >
            {uploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /><span>Uploading...</span></>
            ) : (
              <><Upload className="w-4 h-4" /><span>Upload File</span></>
            )}
          </button>
        </div>

        {/* URL fallback */}
        <input
          type="text"
          value={value?.startsWith('data:') ? '' : (value ?? '')}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image URL"
          data-testid={`${testIdPrefix}-url-input`}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
        />
      </div>
    </div>
  );
};

export default AdminDashboard;

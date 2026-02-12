import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Sparkles, Plus, Trash2, Wand2, ArrowLeft } from 'lucide-react'
import { createStory, generateContent, uploadFile } from '../api'
import { Link } from 'react-router-dom'

const sectionStyle: React.CSSProperties = {
  background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem',
  boxShadow: 'var(--shadow)', marginBottom: '1.5rem'
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 16px', border: '2px solid var(--rose-light)',
  borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', outline: 'none',
  transition: 'border-color 0.2s', background: 'var(--cream)'
}

const btnStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  padding: '10px 20px', borderRadius: 50, border: 'none', fontWeight: 600,
  fontSize: '0.9rem', transition: 'all 0.2s'
}

const btnPrimary: React.CSSProperties = {
  ...btnStyle, background: 'linear-gradient(135deg, var(--burgundy), var(--rose-dark))',
  color: 'white', boxShadow: 'var(--shadow)'
}

const btnSecondary: React.CSSProperties = {
  ...btnStyle, background: 'var(--rose-light)', color: 'var(--burgundy)'
}

export default function Create() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  const [partner1, setPartner1] = useState('')
  const [partner2, setPartner2] = useState('')
  const [startDate, setStartDate] = useState('')
  const [theme, setTheme] = useState('rose')

  // Sections toggle
  const [enableTimeline, setEnableTimeline] = useState(true)
  const [enableGallery, setEnableGallery] = useState(true)
  const [enableCounter, setEnableCounter] = useState(true)
  const [enableLetter, setEnableLetter] = useState(true)
  const [enableReasons, setEnableReasons] = useState(true)
  const [enableAudio, setEnableAudio] = useState(false)

  // Section data
  const [timelineEvents, setTimelineEvents] = useState<any[]>([
    { date: '', title: '', description: '' }
  ])
  const [letterContent, setLetterContent] = useState('')
  const [loveReasons, setLoveReasons] = useState<string[]>([''])
  const [photos, setPhotos] = useState<string[]>([])
  const [audioUrl, setAudioUrl] = useState('')

  const addTimelineEvent = () => setTimelineEvents([...timelineEvents, { date: '', title: '', description: '' }])
  const removeTimelineEvent = (i: number) => setTimelineEvents(timelineEvents.filter((_, idx) => idx !== i))

  const addReason = () => setLoveReasons([...loveReasons, ''])
  const removeReason = (i: number) => setLoveReasons(loveReasons.filter((_, idx) => idx !== i))

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    for (const file of Array.from(e.target.files)) {
      const res = await uploadFile(file)
      if (res.url) setPhotos(prev => [...prev, res.url])
    }
  }

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return
    const res = await uploadFile(e.target.files[0])
    if (res.url) setAudioUrl(res.url)
  }

  const handleGenerate = async (action: string) => {
    setGenerating(true)
    try {
      const res = await generateContent({ action, partner1: partner1 || 'Mon amour', partner2: partner2 || 'Moi', text: letterContent })
      if (action === 'full' && res.generated) {
        const g = res.generated
        setTimelineEvents(g.sections.timeline.events || [])
        setLetterContent(g.sections.letter.content || '')
        setLoveReasons(g.sections.loveReasons.reasons || [''])
        if (!partner1) setPartner1(g.partner1)
        if (!partner2) setPartner2(g.partner2)
        if (!startDate) setStartDate(g.startDate)
      } else if (action === 'timeline' && res.events) {
        setTimelineEvents(res.events)
      } else if (action === 'letter' && res.letter) {
        setLetterContent(res.letter)
      } else if (action === 'reasons' && res.reasons) {
        setLoveReasons(res.reasons)
      } else if (action === 'improve' && res.improved) {
        setLetterContent(res.improved)
      }
    } catch (e) { console.error(e) }
    setGenerating(false)
  }

  const handleSubmit = async () => {
    setLoading(true)
    const sections: any = {}

    if (enableTimeline) {
      sections.timeline = { enabled: true, events: timelineEvents.filter(e => e.title || e.description) }
    }
    if (enableGallery) {
      sections.gallery = { enabled: true, photos }
    }
    if (enableCounter) {
      sections.counter = { enabled: true }
    }
    if (enableLetter) {
      sections.letter = { enabled: true, content: letterContent }
    }
    if (enableReasons) {
      sections.loveReasons = { enabled: true, reasons: loveReasons.filter(r => r.trim()) }
    }
    if (enableAudio) {
      sections.audio = { enabled: true, url: audioUrl }
    }

    try {
      const res = await createStory({ partner1, partner2, startDate, theme, sections })
      if (res.story?.slug) {
        navigate(`/dashboard/${res.story.slug}`)
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 8 }}>
      <div onClick={() => onChange(!checked)} style={{
        width: 44, height: 24, borderRadius: 12, position: 'relative',
        background: checked ? 'var(--rose-dark)' : '#ddd', transition: 'background 0.2s', cursor: 'pointer'
      }}>
        <div style={{
          width: 20, height: 20, borderRadius: 10, background: 'white',
          position: 'absolute', top: 2, left: checked ? 22 : 2, transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
        }} />
      </div>
      <span style={{ fontWeight: 500, color: 'var(--text)' }}>{label}</span>
    </label>
  )

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <div className="hearts-bg" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 680, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--burgundy)', marginBottom: '1.5rem', fontWeight: 500 }}>
          <ArrowLeft size={18} /> Retour
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
            <Heart size={28} fill="var(--rose)" style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Créer votre histoire
          </h1>
          <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
            Remplissez ce que vous souhaitez, ou laissez la magie opérer avec la génération automatique.
          </p>
        </motion.div>

        {/* Auto-generate button */}
        <div style={{ ...sectionStyle, textAlign: 'center', background: 'linear-gradient(135deg, #fef0f5, #fff5f8)' }}>
          <Wand2 size={32} color="var(--burgundy)" style={{ marginBottom: 8 }} />
          <h3 style={{ color: 'var(--burgundy)', marginBottom: 8 }}>Génération magique</h3>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: 16 }}>
            Générez automatiquement une histoire romantique complète
          </p>
          <button onClick={() => handleGenerate('full')} disabled={generating} style={btnPrimary}>
            <Sparkles size={18} /> {generating ? 'Génération...' : 'Tout générer automatiquement'}
          </button>
        </div>

        {/* Basic info */}
        <div style={sectionStyle}>
          <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Informations du couple</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.85rem' }}>Prénom 1</label>
              <input style={inputStyle} value={partner1} onChange={e => setPartner1(e.target.value)} placeholder="Son prénom..." />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.85rem' }}>Prénom 2</label>
              <input style={inputStyle} value={partner2} onChange={e => setPartner2(e.target.value)} placeholder="Votre prénom..." />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.85rem' }}>Date de début</label>
            <input style={inputStyle} type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
        </div>

        {/* Section toggles */}
        <div style={sectionStyle}>
          <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Sections</h3>
          <Toggle label="Timeline" checked={enableTimeline} onChange={setEnableTimeline} />
          <Toggle label="Galerie photos" checked={enableGallery} onChange={setEnableGallery} />
          <Toggle label="Compteur de jours" checked={enableCounter} onChange={setEnableCounter} />
          <Toggle label="Lettre d'amour" checked={enableLetter} onChange={setEnableLetter} />
          <Toggle label="Pourquoi je t'aime" checked={enableReasons} onChange={setEnableReasons} />
          <Toggle label="Audio / Musique" checked={enableAudio} onChange={setEnableAudio} />
        </div>

        {/* Timeline */}
        {enableTimeline && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={sectionStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'var(--burgundy)' }}>Timeline</h3>
              <button onClick={() => handleGenerate('timeline')} disabled={generating} style={btnSecondary}>
                <Wand2 size={16} /> Générer
              </button>
            </div>
            {timelineEvents.map((ev, i) => (
              <div key={i} style={{ padding: '1rem', background: 'var(--cream)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', position: 'relative' }}>
                {timelineEvents.length > 1 && (
                  <button onClick={() => removeTimelineEvent(i)} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: '#c44' }}>
                    <Trash2 size={16} />
                  </button>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <input style={inputStyle} placeholder="Date" value={ev.date} onChange={e => {
                    const copy = [...timelineEvents]; copy[i] = { ...copy[i], date: e.target.value }; setTimelineEvents(copy)
                  }} />
                  <input style={inputStyle} placeholder="Titre du moment" value={ev.title} onChange={e => {
                    const copy = [...timelineEvents]; copy[i] = { ...copy[i], title: e.target.value }; setTimelineEvents(copy)
                  }} />
                </div>
                <textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} placeholder="Description..." value={ev.description} onChange={e => {
                  const copy = [...timelineEvents]; copy[i] = { ...copy[i], description: e.target.value }; setTimelineEvents(copy)
                }} />
              </div>
            ))}
            <button onClick={addTimelineEvent} style={btnSecondary}><Plus size={16} /> Ajouter un moment</button>
          </motion.div>
        )}

        {/* Gallery */}
        {enableGallery && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={sectionStyle}>
            <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Galerie photos</h3>
            <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} style={{ marginBottom: '1rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
              {photos.map((url, i) => (
                <div key={i} style={{ position: 'relative', paddingTop: '100%', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                  <img src={url} alt="" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))} style={{
                    position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white',
                    borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Letter */}
        {enableLetter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={sectionStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'var(--burgundy)' }}>Lettre d'amour</h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => handleGenerate('improve')} disabled={generating || !letterContent} style={btnSecondary}>
                  <Sparkles size={16} /> Améliorer
                </button>
                <button onClick={() => handleGenerate('letter')} disabled={generating} style={btnSecondary}>
                  <Wand2 size={16} /> Générer
                </button>
              </div>
            </div>
            <textarea style={{ ...inputStyle, minHeight: 180, resize: 'vertical', lineHeight: 1.7 }}
              placeholder="Écris ta lettre d'amour ici..." value={letterContent}
              onChange={e => setLetterContent(e.target.value)} />
          </motion.div>
        )}

        {/* Love reasons */}
        {enableReasons && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={sectionStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'var(--burgundy)' }}>Pourquoi je t'aime</h3>
              <button onClick={() => handleGenerate('reasons')} disabled={generating} style={btnSecondary}>
                <Wand2 size={16} /> Générer
              </button>
            </div>
            {loveReasons.map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input style={{ ...inputStyle, flex: 1 }} placeholder={`Raison ${i + 1}...`} value={r} onChange={e => {
                  const copy = [...loveReasons]; copy[i] = e.target.value; setLoveReasons(copy)
                }} />
                {loveReasons.length > 1 && (
                  <button onClick={() => removeReason(i)} style={{ background: 'none', border: 'none', color: '#c44' }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            <button onClick={addReason} style={btnSecondary}><Plus size={16} /> Ajouter</button>
          </motion.div>
        )}

        {/* Audio */}
        {enableAudio && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={sectionStyle}>
            <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Audio / Musique</h3>
            <input type="file" accept="audio/*" onChange={handleAudioUpload} />
            {audioUrl && <audio controls src={audioUrl} style={{ marginTop: '1rem', width: '100%' }} />}
          </motion.div>
        )}

        {/* Submit */}
        <div style={{ textAlign: 'center', marginTop: '2rem', paddingBottom: '3rem' }}>
          <button onClick={handleSubmit} disabled={loading} style={{ ...btnPrimary, padding: '16px 40px', fontSize: '1.1rem' }}>
            <Heart size={20} /> {loading ? 'Création...' : 'Créer notre histoire'}
          </button>
        </div>
      </div>
    </div>
  )
}

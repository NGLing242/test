import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Save, ArrowLeft, Wand2, Sparkles, Plus, Trash2 } from 'lucide-react'
import { getStory, updateStory, generateContent, uploadFile } from '../api'

const sectionStyle: React.CSSProperties = {
  background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem',
  boxShadow: 'var(--shadow)', marginBottom: '1.5rem'
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 16px', border: '2px solid var(--rose-light)',
  borderRadius: 'var(--radius-sm)', fontSize: '0.95rem', outline: 'none',
  background: 'var(--cream)'
}

const btnSecondary: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  padding: '10px 20px', borderRadius: 50, border: 'none', fontWeight: 600,
  fontSize: '0.9rem', background: 'var(--rose-light)', color: 'var(--burgundy)', cursor: 'pointer'
}

export default function Edit() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [story, setStory] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)

  const [partner1, setPartner1] = useState('')
  const [partner2, setPartner2] = useState('')
  const [startDate, setStartDate] = useState('')
  const [timelineEvents, setTimelineEvents] = useState<any[]>([])
  const [letterContent, setLetterContent] = useState('')
  const [loveReasons, setLoveReasons] = useState<string[]>([])
  const [photos, setPhotos] = useState<string[]>([])
  const [audioUrl, setAudioUrl] = useState('')

  useEffect(() => {
    if (!slug) return
    getStory(slug).then(res => {
      const s = res.story
      if (!s) { setLoading(false); return }
      setStory(s)
      setPartner1(s.partner1 || '')
      setPartner2(s.partner2 || '')
      setStartDate(s.startDate || '')
      setTimelineEvents(s.sections?.timeline?.events || [])
      setLetterContent(s.sections?.letter?.content || '')
      setLoveReasons(s.sections?.loveReasons?.reasons || [])
      setPhotos(s.sections?.gallery?.photos || [])
      setAudioUrl(s.sections?.audio?.url || '')
      setLoading(false)
    })
  }, [slug])

  const handleGenerate = async (action: string) => {
    setGenerating(true)
    try {
      const res = await generateContent({ action, partner1, partner2, text: letterContent })
      if (action === 'timeline' && res.events) setTimelineEvents(res.events)
      else if (action === 'letter' && res.letter) setLetterContent(res.letter)
      else if (action === 'reasons' && res.reasons) setLoveReasons(res.reasons)
      else if (action === 'improve' && res.improved) setLetterContent(res.improved)
    } catch (e) { console.error(e) }
    setGenerating(false)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    for (const file of Array.from(e.target.files)) {
      const res = await uploadFile(file)
      if (res.url) setPhotos(prev => [...prev, res.url])
    }
  }

  const handleSave = async () => {
    setSaving(true)
    const sections = { ...story.sections }
    if (sections.timeline) sections.timeline.events = timelineEvents.filter(e => e.title || e.description)
    if (sections.letter) sections.letter.content = letterContent
    if (sections.loveReasons) sections.loveReasons.reasons = loveReasons.filter(r => r.trim())
    if (sections.gallery) sections.gallery.photos = photos
    if (sections.audio) sections.audio.url = audioUrl

    await updateStory(slug!, { partner1, partner2, startDate, sections })
    setSaving(false)
    navigate(`/dashboard/${slug}`)
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2 }}>
        <Heart size={48} color="var(--rose)" />
      </motion.div>
    </div>
  )

  if (!story) return <div style={{ padding: 32, textAlign: 'center' }}>Histoire introuvable</div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', position: 'relative' }}>
      <div className="hearts-bg" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 680, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <Link to={`/dashboard/${slug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--burgundy)', marginBottom: '1.5rem', fontWeight: 500 }}>
          <ArrowLeft size={18} /> Dashboard
        </Link>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--burgundy)', marginBottom: '2rem' }}>
          Modifier l'histoire
        </h1>

        {/* Basic info */}
        <div style={sectionStyle}>
          <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Informations</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.85rem' }}>Prénom 1</label>
              <input style={inputStyle} value={partner1} onChange={e => setPartner1(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.85rem' }}>Prénom 2</label>
              <input style={inputStyle} value={partner2} onChange={e => setPartner2(e.target.value)} />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: '0.85rem' }}>Date de début</label>
            <input style={inputStyle} type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
        </div>

        {/* Timeline */}
        {story.sections?.timeline && (
          <div style={sectionStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'var(--burgundy)' }}>Timeline</h3>
              <button onClick={() => handleGenerate('timeline')} disabled={generating} style={btnSecondary}>
                <Wand2 size={16} /> Générer
              </button>
            </div>
            {timelineEvents.map((ev, i) => (
              <div key={i} style={{ padding: '1rem', background: 'var(--cream)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', position: 'relative' }}>
                {timelineEvents.length > 1 && (
                  <button onClick={() => setTimelineEvents(timelineEvents.filter((_, idx) => idx !== i))}
                    style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', color: '#c44', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <input style={inputStyle} placeholder="Date" value={ev.date} onChange={e => {
                    const copy = [...timelineEvents]; copy[i] = { ...copy[i], date: e.target.value }; setTimelineEvents(copy)
                  }} />
                  <input style={inputStyle} placeholder="Titre" value={ev.title} onChange={e => {
                    const copy = [...timelineEvents]; copy[i] = { ...copy[i], title: e.target.value }; setTimelineEvents(copy)
                  }} />
                </div>
                <textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} placeholder="Description..." value={ev.description} onChange={e => {
                  const copy = [...timelineEvents]; copy[i] = { ...copy[i], description: e.target.value }; setTimelineEvents(copy)
                }} />
              </div>
            ))}
            <button onClick={() => setTimelineEvents([...timelineEvents, { date: '', title: '', description: '' }])} style={btnSecondary}>
              <Plus size={16} /> Ajouter
            </button>
          </div>
        )}

        {/* Letter */}
        {story.sections?.letter && (
          <div style={sectionStyle}>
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
              value={letterContent} onChange={e => setLetterContent(e.target.value)} />
          </div>
        )}

        {/* Love reasons */}
        {story.sections?.loveReasons && (
          <div style={sectionStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ color: 'var(--burgundy)' }}>Pourquoi je t'aime</h3>
              <button onClick={() => handleGenerate('reasons')} disabled={generating} style={btnSecondary}>
                <Wand2 size={16} /> Générer
              </button>
            </div>
            {loveReasons.map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input style={{ ...inputStyle, flex: 1 }} value={r} onChange={e => {
                  const copy = [...loveReasons]; copy[i] = e.target.value; setLoveReasons(copy)
                }} />
                {loveReasons.length > 1 && (
                  <button onClick={() => setLoveReasons(loveReasons.filter((_, idx) => idx !== i))}
                    style={{ background: 'none', border: 'none', color: '#c44', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            <button onClick={() => setLoveReasons([...loveReasons, ''])} style={btnSecondary}>
              <Plus size={16} /> Ajouter
            </button>
          </div>
        )}

        {/* Gallery */}
        {story.sections?.gallery && (
          <div style={sectionStyle}>
            <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Galerie photos</h3>
            <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} style={{ marginBottom: '1rem' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8 }}>
              {photos.map((url, i) => (
                <div key={i} style={{ position: 'relative', paddingTop: '100%', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                  <img src={url} alt="" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))} style={{
                    position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white',
                    borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                  }}><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Save */}
        <div style={{ textAlign: 'center', marginTop: '2rem', paddingBottom: '3rem' }}>
          <button onClick={handleSave} disabled={saving} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '16px 40px', borderRadius: 50, border: 'none', fontWeight: 600,
            fontSize: '1.1rem', background: 'linear-gradient(135deg, var(--burgundy), var(--rose-dark))',
            color: 'white', boxShadow: 'var(--shadow-lg)', cursor: 'pointer'
          }}>
            <Save size={20} /> {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>
    </div>
  )
}

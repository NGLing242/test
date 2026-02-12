import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Eye, Edit3, Share2, ExternalLink, BarChart3, Copy, Check, ArrowLeft, ToggleLeft, ToggleRight } from 'lucide-react'
import { getStory, getStoryStats, updateStory } from '../api'

const cardStyle: React.CSSProperties = {
  background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem',
  boxShadow: 'var(--shadow)', marginBottom: '1.5rem'
}

export default function Dashboard() {
  const { slug } = useParams()
  const [story, setStory] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    Promise.all([getStory(slug), getStoryStats(slug)]).then(([storyRes, statsRes]) => {
      setStory(storyRes.story)
      setStats(statsRes)
      setLoading(false)
    })
  }, [slug])

  const storyUrl = `${window.location.origin}/story/${slug}`

  const copyLink = () => {
    navigator.clipboard.writeText(storyUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const toggleSection = async (sectionKey: string) => {
    if (!story) return
    const sections = { ...story.sections }
    if (sections[sectionKey]) {
      sections[sectionKey] = { ...sections[sectionKey], enabled: !sections[sectionKey].enabled }
    }
    const res = await updateStory(slug!, { sections })
    if (res.story) setStory(res.story)
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2 }}>
        <Heart size={48} color="var(--rose)" />
      </motion.div>
    </div>
  )

  if (!story) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <p>Histoire introuvable</p>
    </div>
  )

  const sectionNames: Record<string, string> = {
    timeline: 'Timeline',
    gallery: 'Galerie',
    counter: 'Compteur de jours',
    letter: 'Lettre d\'amour',
    loveReasons: 'Pourquoi je t\'aime',
    audio: 'Audio / Musique'
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', position: 'relative' }}>
      <div className="hearts-bg" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 700, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--burgundy)', marginBottom: '1.5rem', fontWeight: 500 }}>
          <ArrowLeft size={18} /> Accueil
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--burgundy)', marginBottom: '0.25rem' }}>
            <Heart size={24} fill="var(--rose)" style={{ marginRight: 8, verticalAlign: 'middle' }} />
            {story.partner1} & {story.partner2}
          </h1>
          <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>Tableau de bord de votre histoire</p>
        </motion.div>

        {/* Share link */}
        <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #fef0f5, #fff5f8)' }}>
          <h3 style={{ color: 'var(--burgundy)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Share2 size={20} /> Lien partageable
          </h3>
          <div style={{
            display: 'flex', gap: 8, alignItems: 'center',
            background: 'white', borderRadius: 'var(--radius-sm)', padding: '8px 12px',
            border: '2px solid var(--rose-light)'
          }}>
            <input readOnly value={storyUrl} style={{
              flex: 1, border: 'none', outline: 'none', fontSize: '0.9rem',
              color: 'var(--text)', background: 'transparent'
            }} />
            <button onClick={copyLink} style={{
              display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px',
              borderRadius: 50, border: 'none', fontWeight: 600, fontSize: '0.85rem',
              background: copied ? '#4CAF50' : 'var(--burgundy)', color: 'white',
              transition: 'background 0.2s'
            }}>
              {copied ? <><Check size={16} /> Copié!</> : <><Copy size={16} /> Copier</>}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <Link to={`/story/${slug}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 50, background: 'var(--rose-light)',
              color: 'var(--burgundy)', fontWeight: 500, fontSize: '0.85rem'
            }}>
              <ExternalLink size={16} /> Voir l'histoire
            </Link>
            <Link to={`/edit/${slug}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', borderRadius: 50, background: 'var(--burgundy)',
              color: 'white', fontWeight: 500, fontSize: '0.85rem'
            }}>
              <Edit3 size={16} /> Modifier
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div style={cardStyle}>
          <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={20} /> Statistiques
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{
              textAlign: 'center', padding: '1.5rem', background: 'var(--cream)',
              borderRadius: 'var(--radius-sm)'
            }}>
              <Eye size={28} color="var(--rose-dark)" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--burgundy)', fontWeight: 700 }}>
                {stats?.totalVisits || 0}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Visiteurs</div>
            </div>
            <div style={{
              textAlign: 'center', padding: '1.5rem', background: 'var(--cream)',
              borderRadius: 'var(--radius-sm)'
            }}>
              <Heart size={28} color="var(--rose-dark)" style={{ marginBottom: 8 }} />
              <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--burgundy)', fontWeight: 700 }}>
                {Object.values(story.sections || {}).filter((s: any) => s.enabled).length}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Sections actives</div>
            </div>
          </div>

          {/* Recent visits */}
          {stats?.recentVisits?.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-light)', marginBottom: 8 }}>Visites récentes</h4>
              <div style={{ maxHeight: 200, overflow: 'auto' }}>
                {stats.recentVisits.slice(0, 10).map((v: any, i: number) => (
                  <div key={i} style={{
                    padding: '8px 12px', borderBottom: '1px solid var(--rose-light)',
                    fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between'
                  }}>
                    <span style={{ color: 'var(--text-light)' }}>
                      {new Date(v.timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sections toggle */}
        <div style={cardStyle}>
          <h3 style={{ color: 'var(--burgundy)', marginBottom: '1rem' }}>Activer/Désactiver les sections</h3>
          {Object.entries(story.sections || {}).map(([key, val]: [string, any]) => (
            <div key={key} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0', borderBottom: '1px solid var(--rose-light)'
            }}>
              <span style={{ fontWeight: 500 }}>{sectionNames[key] || key}</span>
              <button onClick={() => toggleSection(key)} style={{
                background: 'none', border: 'none', color: val.enabled ? 'var(--rose-dark)' : '#bbb',
                display: 'flex', alignItems: 'center'
              }}>
                {val.enabled ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Calendar, Clock, Image, Mail, Music, Sparkles } from 'lucide-react'
import { getStory } from '../api'

const fadeIn = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } }
}

function DaysCounter({ startDate }: { startDate: string }) {
  const [days, setDays] = useState(0)
  useEffect(() => {
    const start = new Date(startDate)
    const update = () => {
      const now = new Date()
      setDays(Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))
    }
    update()
    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [startDate])

  const years = Math.floor(days / 365)
  const months = Math.floor((days % 365) / 30)
  const remainDays = days % 30

  return (
    <motion.section variants={fadeIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
      style={{
        textAlign: 'center', padding: '4rem 2rem',
        background: 'linear-gradient(135deg, #fef0f5, #fff5f8, #fef0f5)',
      }}>
      <Clock size={36} color="var(--rose-dark)" style={{ marginBottom: 16 }} />
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: 'var(--burgundy)', marginBottom: 24 }}>
        Ensemble depuis
      </h2>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
        {years > 0 && (
          <div>
            <div style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', fontFamily: 'var(--font-display)', color: 'var(--burgundy)', fontWeight: 700 }}>
              {years}
            </div>
            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>an{years > 1 ? 's' : ''}</div>
          </div>
        )}
        {months > 0 && (
          <div>
            <div style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', fontFamily: 'var(--font-display)', color: 'var(--burgundy)', fontWeight: 700 }}>
              {months}
            </div>
            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>mois</div>
          </div>
        )}
        <div>
          <div style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', fontFamily: 'var(--font-display)', color: 'var(--burgundy)', fontWeight: 700 }}>
            {remainDays}
          </div>
          <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>jour{remainDays > 1 ? 's' : ''}</div>
        </div>
      </div>
      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}
        style={{ marginTop: 24 }}>
        <Heart size={28} fill="var(--rose)" color="var(--rose-dark)" />
      </motion.div>
      <p style={{ color: 'var(--text-light)', marginTop: 12, fontStyle: 'italic' }}>
        {days} jours d'amour et ce n'est que le début...
      </p>
    </motion.section>
  )
}

function TimelineSection({ events }: { events: any[] }) {
  return (
    <motion.section variants={fadeIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
      style={{ padding: '4rem 2rem', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <Calendar size={36} color="var(--rose-dark)" style={{ marginBottom: 12 }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: 'var(--burgundy)' }}>
          Notre timeline
        </h2>
      </div>
      <div style={{ position: 'relative', paddingLeft: 40 }}>
        <div style={{
          position: 'absolute', left: 15, top: 0, bottom: 0, width: 2,
          background: 'linear-gradient(to bottom, var(--rose-light), var(--rose-dark), var(--rose-light))'
        }} />
        {events.map((ev, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.15 }}
            style={{ marginBottom: '2.5rem', position: 'relative' }}
          >
            <div style={{
              position: 'absolute', left: -33, top: 4, width: 18, height: 18,
              borderRadius: '50%', background: 'var(--rose-dark)', border: '3px solid white',
              boxShadow: '0 0 0 3px var(--rose-light)'
            }} />
            <div style={{
              background: 'white', borderRadius: 'var(--radius)', padding: '1.25rem',
              boxShadow: 'var(--shadow)', borderLeft: '3px solid var(--rose)'
            }}>
              {ev.date && <span style={{ fontSize: '0.8rem', color: 'var(--rose-dark)', fontWeight: 600, letterSpacing: 0.5 }}>{ev.date}</span>}
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--burgundy)', margin: '4px 0 8px' }}>
                {ev.title}
              </h3>
              <p style={{ color: 'var(--text-light)', lineHeight: 1.7, fontSize: '0.95rem' }}>{ev.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}

function GallerySection({ photos }: { photos: string[] }) {
  if (!photos.length) return null
  return (
    <motion.section variants={fadeIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
      style={{ padding: '4rem 2rem', background: 'linear-gradient(135deg, #fff5f8, #fef0f5)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Image size={36} color="var(--rose-dark)" style={{ marginBottom: 12 }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: 'var(--burgundy)' }}>
          Nos souvenirs
        </h2>
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1rem', maxWidth: 800, margin: '0 auto'
      }}>
        {photos.map((url, i) => (
          <motion.div key={i} whileHover={{ scale: 1.03 }} style={{
            paddingTop: '100%', position: 'relative', borderRadius: 'var(--radius)',
            overflow: 'hidden', boxShadow: 'var(--shadow)'
          }}>
            <img src={url} alt="" style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
              objectFit: 'cover'
            }} />
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}

function LetterSection({ content }: { content: string }) {
  return (
    <motion.section variants={fadeIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
      style={{ padding: '4rem 2rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Mail size={36} color="var(--rose-dark)" style={{ marginBottom: 12 }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: 'var(--burgundy)' }}>
          Ma lettre pour toi
        </h2>
      </div>
      <div style={{
        maxWidth: 600, margin: '0 auto', background: 'white', borderRadius: 'var(--radius)',
        padding: '2.5rem', boxShadow: 'var(--shadow-lg)', position: 'relative',
        borderTop: '4px solid var(--rose)'
      }}>
        <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)' }}>
          <Heart size={24} fill="var(--rose)" color="var(--rose-dark)" />
        </div>
        <p style={{
          fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.05rem',
          lineHeight: 2, color: 'var(--text)', whiteSpace: 'pre-wrap'
        }}>
          {content}
        </p>
      </div>
    </motion.section>
  )
}

function ReasonsSection({ reasons }: { reasons: string[] }) {
  return (
    <motion.section variants={fadeIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
      style={{ padding: '4rem 2rem', background: 'linear-gradient(135deg, #fef0f5, #fff5f8)' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <Sparkles size={36} color="var(--rose-dark)" style={{ marginBottom: 12 }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: 'var(--burgundy)' }}>
          Pourquoi je t'aime
        </h2>
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1rem', maxWidth: 800, margin: '0 auto'
      }}>
        {reasons.map((r, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ delay: i * 0.08 }}
            style={{
              background: 'white', borderRadius: 'var(--radius)', padding: '1.25rem',
              boxShadow: 'var(--shadow)', display: 'flex', alignItems: 'flex-start', gap: 12
            }}>
            <Heart size={18} fill="var(--rose)" color="var(--rose-dark)" style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ color: 'var(--text)', lineHeight: 1.6, fontSize: '0.95rem' }}>{r}</p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}

function AudioSection({ url }: { url: string }) {
  return (
    <motion.section variants={fadeIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
      style={{ padding: '3rem 2rem', textAlign: 'center' }}>
      <Music size={36} color="var(--rose-dark)" style={{ marginBottom: 12 }} />
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.3rem, 3vw, 1.6rem)', color: 'var(--burgundy)', marginBottom: 16 }}>
        Notre musique
      </h2>
      <audio controls src={url} style={{ maxWidth: 400, width: '100%' }} />
    </motion.section>
  )
}

export default function StoryView() {
  const { slug } = useParams()
  const [story, setStory] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    getStory(slug).then(res => {
      setStory(res.story)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [slug])

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2 }}>
        <Heart size={48} color="var(--rose)" />
      </motion.div>
    </div>
  )

  if (!story) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)', textAlign: 'center', padding: 32 }}>
      <div>
        <Heart size={48} color="var(--rose-light)" style={{ marginBottom: 16 }} />
        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--burgundy)' }}>Histoire introuvable</h2>
        <p style={{ color: 'var(--text-light)', marginTop: 8 }}>Ce lien ne mène à aucune histoire d'amour.</p>
      </div>
    </div>
  )

  const s = story.sections || {}

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}
        style={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center',
          padding: '3rem 2rem', position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg, #fef0f5 0%, #fff5f8 30%, #fef9f4 60%, #fff0f3 100%)'
        }}>
        <div className="hearts-bg" />
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 150, delay: 0.3 }}
        >
          <Heart size={72} fill="var(--rose)" color="var(--rose-dark)" style={{ animation: 'heartbeat 2s infinite' }} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 7vw, 3.5rem)',
            color: 'var(--burgundy)', marginTop: '1.5rem', lineHeight: 1.2
          }}>
          {story.partner1} & {story.partner2}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          style={{
            fontFamily: 'var(--font-display)', fontStyle: 'italic',
            fontSize: 'clamp(1rem, 3vw, 1.3rem)', color: 'var(--text-light)',
            marginTop: '1rem', maxWidth: 500
          }}>
          Notre histoire d'amour
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          style={{ marginTop: '3rem' }}
        >
          <div style={{
            width: 40, height: 40, borderLeft: '2px solid var(--rose-dark)',
            borderBottom: '2px solid var(--rose-dark)', transform: 'rotate(-45deg)',
            animation: 'float 2s ease-in-out infinite', opacity: 0.5
          }} />
        </motion.div>
      </motion.section>

      {/* Counter */}
      {s.counter?.enabled && story.startDate && <DaysCounter startDate={story.startDate} />}

      {/* Timeline */}
      {s.timeline?.enabled && s.timeline.events?.length > 0 && <TimelineSection events={s.timeline.events} />}

      {/* Gallery */}
      {s.gallery?.enabled && s.gallery.photos?.length > 0 && <GallerySection photos={s.gallery.photos} />}

      {/* Letter */}
      {s.letter?.enabled && s.letter.content && <LetterSection content={s.letter.content} />}

      {/* Reasons */}
      {s.loveReasons?.enabled && s.loveReasons.reasons?.length > 0 && <ReasonsSection reasons={s.loveReasons.reasons} />}

      {/* Audio */}
      {s.audio?.enabled && s.audio.url && <AudioSection url={s.audio.url} />}

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '3rem 2rem',
        background: 'linear-gradient(135deg, var(--burgundy), var(--rose-dark))', color: 'white'
      }}>
        <Heart size={24} fill="white" style={{ marginBottom: 8 }} />
        <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.1rem' }}>
          {story.partner1} & {story.partner2}, pour toujours.
        </p>
        <p style={{ opacity: 0.6, fontSize: '0.8rem', marginTop: 12 }}>
          Fait avec amour sur LoveHub
        </p>
      </footer>
    </div>
  )
}

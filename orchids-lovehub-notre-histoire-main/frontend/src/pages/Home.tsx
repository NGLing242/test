import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Sparkles, BookOpen, Share2 } from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: 'easeOut' }
  })
}

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      <div className="hearts-bg" />

      {/* Hero */}
      <div style={{
        position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', minHeight: '100vh',
        padding: '2rem 1.5rem', textAlign: 'center'
      }}>
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          style={{ marginBottom: '1.5rem' }}
        >
          <Heart size={64} fill="#e8a0bf" color="#c76b98" style={{ animation: 'heartbeat 2s infinite' }} />
        </motion.div>

        <motion.h1
          variants={fadeUp} initial="hidden" animate="visible" custom={0}
          style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 6vw, 4rem)',
            color: 'var(--burgundy)', lineHeight: 1.2, marginBottom: '1rem'
          }}
        >
          Notre Histoire
        </motion.h1>

        <motion.p
          variants={fadeUp} initial="hidden" animate="visible" custom={1}
          style={{
            fontFamily: 'var(--font-display)', fontStyle: 'italic',
            fontSize: 'clamp(0.95rem, 2.5vw, 1.2rem)',
            color: 'var(--text-light)', maxWidth: 520, marginBottom: '0.5rem'
          }}
        >
          par LoveHub
        </motion.p>

        <motion.p
          variants={fadeUp} initial="hidden" animate="visible" custom={2}
          style={{
            fontSize: 'clamp(1rem, 2.5vw, 1.15rem)', color: 'var(--text-light)',
            maxWidth: 560, lineHeight: 1.7, marginBottom: '2.5rem'
          }}
        >
          Racontez votre histoire d'amour dans un site unique et partageable.
          Timeline, galerie, lettres, compteur... tout est personnalisable.
        </motion.p>

        <motion.div
          variants={fadeUp} initial="hidden" animate="visible" custom={3}
          style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}
        >
          <Link to="/create" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '14px 32px', background: 'linear-gradient(135deg, var(--burgundy), var(--rose-dark))',
            color: 'white', borderRadius: 50, fontWeight: 600, fontSize: '1.05rem',
            boxShadow: 'var(--shadow-lg)', transition: 'transform 0.2s',
          }}>
            <Sparkles size={20} /> Créer notre histoire
          </Link>
        </motion.div>

        {/* Features */}
        <motion.div
          variants={fadeUp} initial="hidden" animate="visible" custom={4}
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem', marginTop: '4rem', maxWidth: 700, width: '100%'
          }}
        >
          {[
            { icon: <BookOpen size={28} />, title: 'Timeline', desc: 'Vos moments clés' },
            { icon: <Heart size={28} />, title: 'Pourquoi je t\'aime', desc: 'Raisons du cœur' },
            { icon: <Share2 size={28} />, title: 'Partageable', desc: 'Un lien unique' },
          ].map((f, i) => (
            <div key={i} style={{
              padding: '1.5rem', background: 'white', borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow)', textAlign: 'center'
            }}>
              <div style={{ color: 'var(--rose-dark)', marginBottom: 8 }}>{f.icon}</div>
              <h3 style={{ fontSize: '1rem', marginBottom: 4, color: 'var(--burgundy)' }}>{f.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{f.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

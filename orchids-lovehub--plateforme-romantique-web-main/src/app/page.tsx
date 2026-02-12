"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import HeartParticles from "@/components/HeartParticles";
import { motion } from "framer-motion";

const features = [
  {
    icon: "💌",
    title: "Confession Interactive",
    desc: "Declare your love with an immersive interactive experience. Add questions, messages, and let your loved one respond.",
    color: "from-rose-500 to-pink-600",
  },
  {
    icon: "📖",
    title: "Notre Histoire",
    desc: "Create a beautiful timeline of your love story with chapters, photos, and memories you cherish together.",
    color: "from-pink-500 to-fuchsia-600",
  },
  {
    icon: "🎮",
    title: "Love Game",
    desc: "A fun couple quiz game! Test how well you know each other with customizable questions and rounds.",
    color: "from-fuchsia-500 to-purple-600",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
  }),
};

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <HeartParticles />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 glass sticky top-0">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl animate-heartbeat">💖</span>
          <span className="text-xl font-bold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
            LoveHub
          </span>
        </Link>
        <div className="flex items-center gap-3">
          {loading ? null : user ? (
            <Link
              href="/dashboard"
              className="px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full text-sm font-medium hover:shadow-lg hover:shadow-rose-500/25 transition-all"
            >
              Mon Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-5 py-2.5 text-rose-600 hover:bg-rose-50 rounded-full text-sm font-medium transition-all"
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full text-sm font-medium hover:shadow-lg hover:shadow-rose-500/25 transition-all"
              >
                S&apos;inscrire
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-7xl mb-6"
        >
          💝
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="text-4xl md:text-6xl font-bold leading-tight max-w-3xl"
        >
          <span className="bg-gradient-to-r from-rose-600 via-pink-500 to-fuchsia-500 bg-clip-text text-transparent">
            Exprimez votre amour
          </span>
          <br />
          <span className="text-foreground/80">de maniere unique</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed"
        >
          Creez des experiences romantiques interactives et partagez-les avec
          votre moitie. Confessions, histoires d&apos;amour et jeux de couple.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="mt-8 flex flex-col sm:flex-row gap-4"
        >
          <Link
            href={user ? "/dashboard" : "/register"}
            className="px-8 py-3.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full font-semibold text-lg hover:shadow-xl hover:shadow-rose-500/30 transition-all animate-pulse-glow"
          >
            Commencer gratuitement
          </Link>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 py-16 max-w-5xl mx-auto">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center mb-12"
        >
          <span className="bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
            3 experiences magiques
          </span>
        </motion.h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="group relative bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-300 border border-rose-100 hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform`}>
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 text-foreground">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 px-6 py-16 max-w-4xl mx-auto">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center mb-12"
        >
          <span className="bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
            Comment ca marche ?
          </span>
        </motion.h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "1", title: "Creez votre compte", desc: "Inscrivez-vous en quelques secondes" },
            { step: "2", title: "Creez votre projet", desc: "Choisissez un type et personnalisez-le" },
            { step: "3", title: "Partagez le lien", desc: "Envoyez le lien magique a votre moitie" },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                {s.step}
              </div>
              <h3 className="font-bold text-lg mb-1">{s.title}</h3>
              <p className="text-muted-foreground text-sm">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 border-t border-rose-100">
        <p className="text-muted-foreground text-sm">
          Fait avec <span className="text-rose-500">❤</span> par LoveHub — {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

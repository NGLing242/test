"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { pub } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import HeartParticles from "@/components/HeartParticles";

interface Project {
  id: string;
  type: string;
  title: string;
  share_id: string;
  content: any;
}

export default function SharePage() {
  const params = useParams();
  const shareId = params.shareId as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await pub.get(shareId);
        setProject(data.project);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [shareId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-5xl">
          💖
        </motion.div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 p-6 text-center">
        <div className="text-5xl mb-4">💔</div>
        <h1 className="text-2xl font-bold mb-2">Projet introuvable</h1>
        <p className="text-muted-foreground">Ce lien n&apos;est plus disponible</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 relative">
      <HeartParticles />
      <div className="relative z-10">
        {project.type === "confession" && <ConfessionView project={project} shareId={shareId} />}
        {project.type === "story" && <StoryView project={project} />}
        {project.type === "lovegame" && <LoveGameView project={project} shareId={shareId} />}
      </div>
      {/* Footer */}
      <div className="relative z-10 text-center py-6 opacity-50">
        <p className="text-xs text-muted-foreground">
          Cree avec <span className="text-rose-500">❤</span> sur LoveHub
        </p>
      </div>
    </div>
  );
}

/* ─── Confession View ─── */
function ConfessionView({ project, shareId }: { project: Project; shareId: string }) {
  const c = project.content;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState(0);

  const questions = c.questions || [];
  const totalSteps = 1 + questions.length; // message + questions

  const submitAnswers = async () => {
    try {
      await pub.answer(shareId, answers);
      setSubmitted(true);
    } catch {}
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.8 }} className="text-7xl mb-6">
          💝
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-3xl font-bold mb-2">
          Merci {c.recipient_name || ""} !
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-muted-foreground">
          Vos reponses ont ete envoyees avec amour 💕
        </motion.p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="message"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="max-w-md w-full text-center"
          >
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-6xl mb-6">
              💌
            </motion.div>
            {c.recipient_name && (
              <h2 className="text-xl text-muted-foreground mb-2">Pour toi, {c.recipient_name}</h2>
            )}
            <div className="bg-white rounded-2xl p-8 shadow-xl shadow-rose-500/10 border border-rose-100 mb-8">
              <p className="text-lg leading-relaxed whitespace-pre-wrap">
                {c.message || "Je t'aime plus que tout au monde... 💕"}
              </p>
              {c.sender_name && (
                <p className="mt-6 text-rose-500 font-medium">— {c.sender_name}</p>
              )}
            </div>
            <button
              onClick={() => setStep(1)}
              className="px-8 py-3.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full font-semibold hover:shadow-xl hover:shadow-rose-500/30 transition-all animate-pulse-glow"
            >
              {questions.length > 0 ? "Repondre aux questions 💕" : "Merci 💕"}
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={`q-${step}`}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="max-w-md w-full"
          >
            {step <= questions.length ? (
              <div className="text-center">
                <div className="mb-4 flex justify-center gap-1.5">
                  {questions.map((_: any, i: number) => (
                    <div key={i} className={`w-2.5 h-2.5 rounded-full transition-colors ${i < step ? "bg-rose-500" : "bg-rose-200"}`} />
                  ))}
                </div>
                <div className="bg-white rounded-2xl p-8 shadow-xl shadow-rose-500/10 border border-rose-100">
                  <h3 className="text-xl font-bold mb-6">{questions[step - 1]?.text}</h3>
                  {questions[step - 1]?.type === "rating" ? (
                    <div className="flex justify-center gap-2 mb-6">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => {
                            setRating(n);
                            setAnswers((prev) => ({ ...prev, [questions[step - 1].id]: n }));
                          }}
                          className={`text-3xl transition-transform hover:scale-125 ${n <= rating ? "grayscale-0" : "grayscale"}`}
                        >
                          ❤️
                        </button>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      value={answers[questions[step - 1]?.id] || ""}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [questions[step - 1].id]: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all resize-none mb-4"
                      placeholder="Votre reponse..."
                    />
                  )}
                  <button
                    onClick={() => {
                      if (step < questions.length) {
                        setStep(step + 1);
                        setRating(0);
                      } else {
                        submitAnswers();
                      }
                    }}
                    className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-md transition-all"
                  >
                    {step < questions.length ? "Suivant →" : "Envoyer 💕"}
                  </button>
                </div>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Story View ─── */
function StoryView({ project }: { project: Project }) {
  const c = project.content;
  const names = c.couple_names || ["", ""];
  const chapters = c.chapters || [];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center px-6 py-20">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="text-6xl mb-6">
          📖
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent"
        >
          {names[0] && names[1] ? `${names[0]} & ${names[1]}` : project.title}
        </motion.h1>
        {c.start_date && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-3 text-muted-foreground">
            Depuis le {c.start_date}
          </motion.p>
        )}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-4 text-2xl">
          💕
        </motion.div>
      </div>

      {/* Chapters */}
      <div className="max-w-2xl mx-auto px-6 pb-20">
        {/* Timeline line */}
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-rose-300 to-pink-300" />
          {chapters.map((ch: any, i: number) => (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative pl-14 pb-10"
            >
              <div className="absolute left-3 w-5 h-5 rounded-full bg-gradient-to-br from-rose-500 to-pink-500 border-4 border-rose-50" />
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-rose-100 hover:shadow-lg hover:shadow-rose-500/5 transition-shadow">
                <h3 className="text-xl font-bold text-rose-600 mb-2">{ch.title || `Chapitre ${i + 1}`}</h3>
                {ch.image_url && (
                  <div className="mb-4 rounded-xl overflow-hidden">
                    <img src={ch.image_url} alt={ch.title} className="w-full h-48 object-cover" />
                  </div>
                )}
                <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
                  {ch.text || "Un moment magique de notre histoire..."}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Love Game View ─── */
function LoveGameView({ project, shareId }: { project: Project; shareId: string }) {
  const c = project.content;
  const rounds = c.rounds || [];
  const names = c.player_names || ["Joueur 1", "Joueur 2"];
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);

  const handleAnswer = (optIdx: number) => {
    if (showResult) return;
    setSelectedAnswer(optIdx);
    setShowResult(true);
    if (optIdx === rounds[currentRound]?.correct) {
      setScore((s) => s + 1);
    }
  };

  const nextRound = () => {
    if (currentRound + 1 >= rounds.length) {
      pub.answer(shareId, { score, total: rounds.length }).catch(() => {});
      setFinished(true);
    } else {
      setCurrentRound((r) => r + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  };

  if (rounds.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="text-5xl mb-4">🎮</div>
        <h1 className="text-2xl font-bold">Le jeu n&apos;est pas encore pret</h1>
        <p className="text-muted-foreground mt-2">Revenez bientot !</p>
      </div>
    );
  }

  if (finished) {
    const percent = Math.round((score / rounds.length) * 100);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="text-7xl mb-6">
          {percent >= 80 ? "🏆" : percent >= 50 ? "💕" : "💪"}
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-3xl font-bold mb-2">
          {percent >= 80 ? "Parfait !" : percent >= 50 ? "Bien joue !" : "Continuez a apprendre !"}
        </motion.h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <p className="text-5xl font-bold bg-gradient-to-r from-rose-500 to-pink-600 bg-clip-text text-transparent my-4">
            {score}/{rounds.length}
          </p>
          <p className="text-muted-foreground mb-6">
            {names[0]} & {names[1]} — Score de compatibilite : {percent}%
          </p>
          <div className="w-64 h-3 bg-rose-100 rounded-full mx-auto overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ delay: 0.6, duration: 1 }}
              className="h-full bg-gradient-to-r from-rose-500 to-pink-600 rounded-full"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  const round = rounds[currentRound];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="text-4xl mb-3">🎮</div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
          {names[0] || "Joueur 1"} & {names[1] || "Joueur 2"}
        </h1>
        <div className="flex justify-center gap-1.5 mt-4">
          {rounds.map((_: any, i: number) => (
            <div key={i} className={`w-3 h-3 rounded-full transition-colors ${i < currentRound ? "bg-rose-500" : i === currentRound ? "bg-rose-400 animate-pulse" : "bg-rose-200"}`} />
          ))}
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentRound}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl p-8 shadow-xl shadow-rose-500/10 border border-rose-100 text-center">
            <p className="text-xs text-rose-400 font-medium mb-2">Question {currentRound + 1}/{rounds.length}</p>
            <h2 className="text-xl font-bold mb-8">{round.question}</h2>

            <div className="space-y-3">
              {(round.options || []).map((opt: string, oi: number) => {
                let cls = "w-full py-4 px-6 rounded-xl text-left font-medium border-2 transition-all ";
                if (showResult) {
                  if (oi === round.correct) cls += "border-green-400 bg-green-50 text-green-700";
                  else if (oi === selectedAnswer) cls += "border-red-300 bg-red-50 text-red-600";
                  else cls += "border-rose-100 opacity-50";
                } else {
                  cls += "border-rose-100 hover:border-rose-300 hover:bg-rose-50 cursor-pointer active:scale-[0.98]";
                }
                return (
                  <button key={oi} onClick={() => handleAnswer(oi)} className={cls} disabled={showResult}>
                    <span className="mr-2">{oi === 0 ? "💗" : "💜"}</span>
                    {opt || `Option ${oi + 1}`}
                  </button>
                );
              })}
            </div>

            {showResult && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
                <p className="text-sm mb-3">
                  {selectedAnswer === round.correct ? (
                    <span className="text-green-600 font-medium">Bonne reponse ! 🎉</span>
                  ) : (
                    <span className="text-red-500 font-medium">Mauvaise reponse 😅</span>
                  )}
                </p>
                <button
                  onClick={nextRound}
                  className="w-full py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-md transition-all"
                >
                  {currentRound + 1 >= rounds.length ? "Voir les resultats 🏆" : "Question suivante →"}
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Score */}
      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground">Score : <span className="font-bold text-rose-600">{score}</span>/{rounds.length}</p>
      </div>
    </div>
  );
}

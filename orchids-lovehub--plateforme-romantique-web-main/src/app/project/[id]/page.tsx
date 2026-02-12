"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { projects as projectsApi } from "@/lib/api";
import { motion } from "framer-motion";

interface Project {
  id: string;
  type: string;
  title: string;
  share_id: string;
  content: any;
  settings: any;
}

export default function ProjectEditorPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const saveTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const loadProject = useCallback(async () => {
    try {
      const data = await projectsApi.get(projectId);
      setProject(data.project);
    } catch {
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }, [projectId, router]);

  useEffect(() => {
    if (user) loadProject();
  }, [user, loadProject]);

  const autoSave = useCallback(
    (updatedProject: Project) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => {
        setSaving(true);
        try {
          await projectsApi.update(updatedProject.id, {
            title: updatedProject.title,
            content: updatedProject.content,
            settings: updatedProject.settings,
          });
          setLastSaved(new Date());
        } catch {}
        setSaving(false);
      }, 1000);
    },
    []
  );

  const updateContent = (path: string, value: any) => {
    if (!project) return;
    const keys = path.split(".");
    const newContent = JSON.parse(JSON.stringify(project.content));
    let obj = newContent;
    for (let i = 0; i < keys.length - 1; i++) {
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    const updated = { ...project, content: newContent };
    setProject(updated);
    autoSave(updated);
  };

  const updateTitle = (title: string) => {
    if (!project) return;
    const updated = { ...project, title };
    setProject(updated);
    autoSave(updated);
  };

  if (loading || !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50">
        <div className="text-3xl animate-heartbeat">💖</div>
      </div>
    );
  }

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/share/${project.share_id}` : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50">
      {/* Nav */}
      <nav className="glass sticky top-0 z-20 flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-rose-500 hover:text-rose-700 transition-colors text-sm font-medium">
            ← Retour
          </Link>
          <div className="hidden sm:block h-5 w-px bg-rose-200" />
          <input
            value={project.title}
            onChange={(e) => updateTitle(e.target.value)}
            className="text-lg font-bold bg-transparent border-none outline-none text-foreground max-w-[200px] sm:max-w-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground hidden sm:block">
            {saving ? "Sauvegarde..." : lastSaved ? `Sauvegarde ${lastSaved.toLocaleTimeString("fr-FR")}` : ""}
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(shareUrl);
              alert("Lien copie !");
            }}
            className="px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-lg text-sm font-medium hover:shadow-md transition-all flex items-center gap-1.5"
          >
            🔗 Partager
          </button>
          <Link
            href={`/share/${project.share_id}`}
            target="_blank"
            className="px-4 py-2 border border-rose-200 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            👁 Apercu
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {project.type === "confession" && (
          <ConfessionEditor content={project.content} updateContent={updateContent} />
        )}
        {project.type === "story" && (
          <StoryEditor content={project.content} updateContent={updateContent} />
        )}
        {project.type === "lovegame" && (
          <LoveGameEditor content={project.content} updateContent={updateContent} />
        )}

        {/* Share link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-10 bg-white rounded-2xl border border-rose-100 p-6"
        >
          <h3 className="font-bold text-lg mb-2 flex items-center gap-2">🔗 Lien de partage</h3>
          <p className="text-sm text-muted-foreground mb-3">Partagez ce lien avec votre moitie</p>
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              className="flex-1 px-4 py-3 rounded-xl border border-rose-200 bg-rose-50/50 text-sm outline-none"
            />
            <button
              onClick={() => { navigator.clipboard.writeText(shareUrl); alert("Copie !"); }}
              className="px-5 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-medium text-sm hover:shadow-md transition-all"
            >
              Copier
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

/* ─── Confession Editor ─── */
function ConfessionEditor({ content, updateContent }: { content: any; updateContent: (p: string, v: any) => void }) {
  const addQuestion = () => {
    const questions = [...(content.questions || [])];
    questions.push({ id: `q${Date.now()}`, text: "", type: "text" });
    updateContent("questions", questions);
  };
  const removeQuestion = (idx: number) => {
    const questions = [...(content.questions || [])];
    questions.splice(idx, 1);
    updateContent("questions", questions);
  };

  return (
    <div className="space-y-6">
      <Section title="💌 Informations" icon="💌">
        <Field label="Nom du destinataire" value={content.recipient_name || ""} onChange={(v) => updateContent("recipient_name", v)} placeholder="Le prenom de votre moitie" />
        <Field label="Votre nom" value={content.sender_name || ""} onChange={(v) => updateContent("sender_name", v)} placeholder="Votre prenom" />
      </Section>

      <Section title="💕 Votre message" icon="💕">
        <label className="block text-sm font-medium mb-1.5">Message d&apos;amour</label>
        <textarea
          value={content.message || ""}
          onChange={(e) => updateContent("message", e.target.value)}
          rows={5}
          className="w-full px-4 py-3 rounded-xl border border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all resize-none"
          placeholder="Ecrivez votre declaration..."
        />
      </Section>

      <Section title="❓ Questions interactives" icon="❓">
        {(content.questions || []).map((q: any, i: number) => (
          <div key={q.id} className="flex gap-3 items-start mb-3">
            <div className="flex-1">
              <input
                value={q.text}
                onChange={(e) => {
                  const questions = [...content.questions];
                  questions[i] = { ...questions[i], text: e.target.value };
                  updateContent("questions", questions);
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm"
                placeholder={`Question ${i + 1}...`}
              />
            </div>
            <select
              value={q.type}
              onChange={(e) => {
                const questions = [...content.questions];
                questions[i] = { ...questions[i], type: e.target.value };
                updateContent("questions", questions);
              }}
              className="px-3 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 text-sm outline-none"
            >
              <option value="text">Texte</option>
              <option value="rating">Note</option>
            </select>
            <button onClick={() => removeQuestion(i)} className="text-red-400 hover:text-red-600 text-lg px-2 pt-1">×</button>
          </div>
        ))}
        <button onClick={addQuestion} className="text-sm text-rose-600 font-medium hover:underline mt-2">
          + Ajouter une question
        </button>
      </Section>
    </div>
  );
}

/* ─── Story Editor ─── */
function StoryEditor({ content, updateContent }: { content: any; updateContent: (p: string, v: any) => void }) {
  const addChapter = () => {
    const chapters = [...(content.chapters || [])];
    chapters.push({ id: `ch${Date.now()}`, title: "", text: "", image_url: "" });
    updateContent("chapters", chapters);
  };
  const removeChapter = (idx: number) => {
    const chapters = [...(content.chapters || [])];
    chapters.splice(idx, 1);
    updateContent("chapters", chapters);
  };

  return (
    <div className="space-y-6">
      <Section title="💑 Le couple" icon="💑">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prenom 1" value={(content.couple_names || ["", ""])[0]} onChange={(v) => updateContent("couple_names", [v, (content.couple_names || ["", ""])[1]])} placeholder="Prenom" />
          <Field label="Prenom 2" value={(content.couple_names || ["", ""])[1]} onChange={(v) => updateContent("couple_names", [(content.couple_names || ["", ""])[0], v])} placeholder="Prenom" />
        </div>
        <Field label="Date de debut" value={content.start_date || ""} onChange={(v) => updateContent("start_date", v)} placeholder="14/02/2024" />
      </Section>

      <Section title="📖 Chapitres" icon="📖">
        {(content.chapters || []).map((ch: any, i: number) => (
          <div key={ch.id} className="bg-rose-50/50 rounded-xl p-4 mb-4 border border-rose-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-rose-600">Chapitre {i + 1}</span>
              <button onClick={() => removeChapter(i)} className="text-red-400 hover:text-red-600 text-sm">Supprimer</button>
            </div>
            <input
              value={ch.title}
              onChange={(e) => {
                const chapters = [...content.chapters];
                chapters[i] = { ...chapters[i], title: e.target.value };
                updateContent("chapters", chapters);
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm mb-3"
              placeholder="Titre du chapitre"
            />
            <textarea
              value={ch.text}
              onChange={(e) => {
                const chapters = [...content.chapters];
                chapters[i] = { ...chapters[i], text: e.target.value };
                updateContent("chapters", chapters);
              }}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm resize-none mb-3"
              placeholder="Racontez ce moment..."
            />
            <input
              value={ch.image_url}
              onChange={(e) => {
                const chapters = [...content.chapters];
                chapters[i] = { ...chapters[i], image_url: e.target.value };
                updateContent("chapters", chapters);
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm"
              placeholder="URL de l'image (optionnel)"
            />
          </div>
        ))}
        <button onClick={addChapter} className="text-sm text-rose-600 font-medium hover:underline mt-2">
          + Ajouter un chapitre
        </button>
      </Section>
    </div>
  );
}

/* ─── Love Game Editor ─── */
function LoveGameEditor({ content, updateContent }: { content: any; updateContent: (p: string, v: any) => void }) {
  const addRound = () => {
    const rounds = [...(content.rounds || [])];
    rounds.push({ id: `r${Date.now()}`, question: "", options: ["Joueur 1", "Joueur 2"], correct: 0 });
    updateContent("rounds", rounds);
  };
  const removeRound = (idx: number) => {
    const rounds = [...(content.rounds || [])];
    rounds.splice(idx, 1);
    updateContent("rounds", rounds);
  };

  return (
    <div className="space-y-6">
      <Section title="🎮 Les joueurs" icon="🎮">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Joueur 1" value={(content.player_names || ["", ""])[0]} onChange={(v) => updateContent("player_names", [v, (content.player_names || ["", ""])[1]])} placeholder="Prenom" />
          <Field label="Joueur 2" value={(content.player_names || ["", ""])[1]} onChange={(v) => updateContent("player_names", [(content.player_names || ["", ""])[0], v])} placeholder="Prenom" />
        </div>
      </Section>

      <Section title="🎯 Questions du quiz" icon="🎯">
        {(content.rounds || []).map((r: any, i: number) => (
          <div key={r.id} className="bg-rose-50/50 rounded-xl p-4 mb-4 border border-rose-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-rose-600">Question {i + 1}</span>
              <button onClick={() => removeRound(i)} className="text-red-400 hover:text-red-600 text-sm">Supprimer</button>
            </div>
            <input
              value={r.question}
              onChange={(e) => {
                const rounds = [...content.rounds];
                rounds[i] = { ...rounds[i], question: e.target.value };
                updateContent("rounds", rounds);
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm mb-3"
              placeholder="Ecrivez la question..."
            />
            <div className="grid grid-cols-2 gap-3 mb-3">
              {(r.options || []).map((opt: string, oi: number) => (
                <input
                  key={oi}
                  value={opt}
                  onChange={(e) => {
                    const rounds = [...content.rounds];
                    const options = [...rounds[i].options];
                    options[oi] = e.target.value;
                    rounds[i] = { ...rounds[i], options };
                    updateContent("rounds", rounds);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm"
                  placeholder={`Option ${oi + 1}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Bonne reponse :</span>
              <select
                value={r.correct}
                onChange={(e) => {
                  const rounds = [...content.rounds];
                  rounds[i] = { ...rounds[i], correct: parseInt(e.target.value) };
                  updateContent("rounds", rounds);
                }}
                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-sm outline-none"
              >
                {(r.options || []).map((_: any, oi: number) => (
                  <option key={oi} value={oi}>{r.options[oi] || `Option ${oi + 1}`}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
        <button onClick={addRound} className="text-sm text-rose-600 font-medium hover:underline mt-2">
          + Ajouter une question
        </button>
      </Section>
    </div>
  );
}

/* ─── Shared components ─── */
function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-rose-100 p-6"
    >
      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">{title}</h3>
      {children}
    </motion.div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="mb-3">
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all text-sm"
        placeholder={placeholder}
      />
    </div>
  );
}

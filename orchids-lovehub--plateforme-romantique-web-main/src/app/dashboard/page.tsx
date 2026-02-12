"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { projects as projectsApi } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";

const PROJECT_TYPES = [
  { type: "confession", icon: "💌", title: "Confession Interactive", desc: "Declarez votre amour avec un message interactif", color: "from-rose-500 to-pink-600" },
  { type: "story", icon: "📖", title: "Notre Histoire", desc: "Racontez votre histoire d'amour en chapitres", color: "from-pink-500 to-fuchsia-600" },
  { type: "lovegame", icon: "🎮", title: "Love Game", desc: "Un quiz amusant pour tester votre complicite", color: "from-fuchsia-500 to-purple-600" },
];

interface Project {
  id: string;
  type: string;
  title: string;
  share_id: string;
  created_at: string;
  updated_at: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [creating, setCreating] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const loadProjects = useCallback(async () => {
    try {
      const data = await projectsApi.list();
      setProjectsList(data.projects);
    } catch {
    } finally {
      setLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) loadProjects();
  }, [user, authLoading, router, loadProjects]);

  const handleCreate = async () => {
    if (!newTitle.trim() || !selectedType) return;
    setCreating(true);
    try {
      const data = await projectsApi.create(selectedType, newTitle.trim());
      router.push(`/project/${data.project.id}`);
    } catch {
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce projet ?")) return;
    try {
      await projectsApi.delete(id);
      setProjectsList((prev) => prev.filter((p) => p.id !== id));
    } catch {}
  };

  const getTypeInfo = (type: string) => PROJECT_TYPES.find((t) => t.type === type) || PROJECT_TYPES[0];

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50">
        <div className="text-3xl animate-heartbeat">💖</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50">
      {/* Nav */}
      <nav className="glass sticky top-0 z-20 flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl animate-heartbeat">💖</span>
          <span className="text-xl font-bold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
            LoveHub
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground hidden sm:block">Bonjour, {user.name} !</span>
          <button onClick={logout} className="text-sm text-rose-500 hover:text-rose-700 font-medium transition-colors">
            Deconnexion
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
              Mes Projets
            </h1>
            <p className="text-muted-foreground mt-1">Gerez vos experiences romantiques</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-rose-500/25 transition-all flex items-center gap-2"
          >
            <span className="text-lg">+</span> Nouveau Projet
          </button>
        </div>

        {/* Create Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
              onClick={() => setShowCreate(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-rose-100"
              >
                <h2 className="text-2xl font-bold mb-1 bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent">
                  Nouveau Projet
                </h2>
                <p className="text-muted-foreground text-sm mb-5">Choisissez le type et donnez-lui un nom</p>

                <div className="grid gap-3 mb-5">
                  {PROJECT_TYPES.map((pt) => (
                    <button
                      key={pt.type}
                      onClick={() => setSelectedType(pt.type)}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                        selectedType === pt.type
                          ? "border-rose-400 bg-rose-50 shadow-sm"
                          : "border-rose-100 hover:border-rose-200"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${pt.color} flex items-center justify-center text-xl shrink-0`}>
                        {pt.icon}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{pt.title}</p>
                        <p className="text-xs text-muted-foreground">{pt.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Nom du projet..."
                  className="w-full px-4 py-3 rounded-xl border border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none transition-all mb-5"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCreate(false)}
                    className="flex-1 py-3 rounded-xl border border-rose-200 text-foreground font-medium hover:bg-rose-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleCreate}
                    disabled={!newTitle.trim() || !selectedType || creating}
                    className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-rose-500/25 transition-all disabled:opacity-50"
                  >
                    {creating ? "Creation..." : "Creer"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Projects list */}
        {loadingProjects ? (
          <div className="text-center py-20">
            <div className="text-4xl animate-heartbeat mb-4">💖</div>
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        ) : projectsList.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">💝</div>
            <h3 className="text-xl font-bold mb-2">Aucun projet pour le moment</h3>
            <p className="text-muted-foreground mb-6">Creez votre premiere experience romantique !</p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-rose-500/25 transition-all"
            >
              Creer mon premier projet
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projectsList.map((project, i) => {
              const info = getTypeInfo(project.type);
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-2xl border border-rose-100 shadow-sm hover:shadow-lg hover:shadow-rose-500/10 transition-all group"
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-lg`}>
                        {info.icon}
                      </div>
                      <span className="text-xs text-muted-foreground bg-rose-50 px-2.5 py-1 rounded-full">
                        {info.title}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg mb-1 text-foreground">{project.title}</h3>
                    <p className="text-xs text-muted-foreground mb-4">
                      Cree le {new Date(project.created_at).toLocaleDateString("fr-FR")}
                    </p>
                    <div className="flex gap-2">
                      <Link
                        href={`/project/${project.id}`}
                        className="flex-1 text-center py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl text-sm font-medium hover:shadow-md hover:shadow-rose-500/20 transition-all"
                      >
                        Modifier
                      </Link>
                      <button
                        onClick={() => {
                          const url = `${window.location.origin}/share/${project.share_id}`;
                          navigator.clipboard.writeText(url);
                          alert("Lien copie !");
                        }}
                        className="px-3 py-2.5 border border-rose-200 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Copier le lien"
                      >
                        🔗
                      </button>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="px-3 py-2.5 border border-rose-200 rounded-xl text-sm text-red-500 hover:bg-red-50 transition-colors"
                        title="Supprimer"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

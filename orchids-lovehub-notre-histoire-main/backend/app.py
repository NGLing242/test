import os
import uuid
import random
import string
from datetime import datetime, timezone
from functools import wraps

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Use mongomock for in-memory MongoDB (no server needed)
try:
    import mongomock
    client = mongomock.MongoClient()
except ImportError:
    from pymongo import MongoClient
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    client = MongoClient(MONGO_URI)

db = client["lovehub_notre_histoire"]
stories_col = db["stories"]
visits_col = db["visits"]

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


def generate_slug(length=8):
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=length))


def now_iso():
    return datetime.now(timezone.utc).isoformat()


# ─── ROMANTIC CONTENT GENERATION ──────────────────────────────

LOVE_REASONS = [
    "La façon dont tu ris quand tu essaies de ne pas rire",
    "Ton regard quand tu penses que je ne te vois pas",
    "Ta voix douce quand tu me dis bonne nuit",
    "La chaleur de ta main dans la mienne",
    "Ton sourire qui illumine mes journées les plus sombres",
    "Ta patience infinie avec mes petits défauts",
    "La manière dont tu danses quand personne ne regarde",
    "Ton parfum qui me donne l'impression d'être chez moi",
    "Tes yeux qui brillent quand tu parles de tes passions",
    "Le son de ton cœur quand je pose ma tête sur ta poitrine",
    "Ta façon de toujours savoir quoi dire pour me réconforter",
    "Les petits mots que tu laisses pour moi le matin",
    "Ton rire contagieux qui remplit toute la pièce",
    "La douceur de tes baisers sur mon front",
    "Ta détermination qui m'inspire chaque jour",
    "La façon dont tu me regardes comme si j'étais la seule personne au monde",
    "Tes câlins qui effacent toutes mes inquiétudes",
    "Ta générosité envers ceux que tu aimes",
    "Les souvenirs qu'on crée ensemble chaque jour",
    "Le simple fait que tu existes dans ma vie",
]

SWEET_MEMORIES = [
    {
        "title": "Notre premier regard",
        "text": "Ce jour-là, le temps s'est arrêté. Nos yeux se sont croisés et j'ai su que plus rien ne serait jamais pareil. Un instant suspendu, gravé à jamais dans ma mémoire.",
    },
    {
        "title": "Notre premier rendez-vous",
        "text": "Le cœur battant, les mains tremblantes, et pourtant cette certitude absolue que c'était le début de quelque chose d'extraordinaire. Chaque seconde passée ensemble confirmait ce que je ressentais déjà.",
    },
    {
        "title": "Notre premier fou rire",
        "text": "On a ri jusqu'aux larmes, sans pouvoir s'arrêter. C'est à ce moment que j'ai compris que tu étais la personne avec qui je voulais rire pour toujours.",
    },
    {
        "title": "Notre premier voyage",
        "text": "Partir ensemble, découvrir le monde main dans la main. Chaque paysage était plus beau parce que tu étais là pour le contempler avec moi.",
    },
    {
        "title": "Notre premier 'je t'aime'",
        "text": "Ces trois mots, murmurés dans le silence de la nuit, ont changé nos vies pour toujours. Mon cœur a explosé de bonheur en les entendant de ta bouche.",
    },
    {
        "title": "Un soir d'été ensemble",
        "text": "Allongés sous les étoiles, à parler de nos rêves et de notre avenir. Le monde entier semblait être fait juste pour nous deux.",
    },
    {
        "title": "Un dimanche matin paresseux",
        "text": "Rester au lit, enlacés, sans aucune envie d'affronter le monde. Juste toi, moi, et le bonheur simple d'être ensemble.",
    },
    {
        "title": "La danse sous la pluie",
        "text": "Quand la pluie a commencé à tomber, au lieu de courir nous avons dansé. Trempés et heureux, comme dans un film romantique dont nous étions les héros.",
    },
]

ROMANTIC_LETTERS = [
    "Mon amour,\n\nChaque matin, en ouvrant les yeux, ma première pensée est pour toi. Tu es le soleil qui éclaire mes journées et la lune qui veille sur mes nuits.\n\nAvant de te connaître, je ne savais pas qu'on pouvait aimer aussi profondément. Tu as transformé ma vie en une aventure extraordinaire, pleine de rires, de tendresse et de moments magiques.\n\nJe veux que tu saches que chaque instant passé avec toi est un trésor que je garde précieusement dans mon cœur. Tu me rends meilleur(e), plus fort(e), plus heureux(se).\n\nJe t'aime plus que les mots ne pourront jamais l'exprimer.\n\nÀ toi, pour toujours.",
    "Mon cœur,\n\nSi je devais écrire toutes les raisons pour lesquelles je t'aime, il me faudrait une éternité et toutes les feuilles du monde. Mais laisse-moi essayer...\n\nJe t'aime pour ta façon de me faire rire quand tout va mal. Je t'aime pour la chaleur de tes bras qui est mon refuge. Je t'aime pour ta patience, ta douceur, et cette lumière dans tes yeux quand tu me regardes.\n\nTu es ma plus belle histoire, celle que je veux relire encore et encore, celle dont je ne me lasserai jamais.\n\nAvec tout mon amour, aujourd'hui et pour toujours.",
    "À la personne qui fait battre mon cœur,\n\nJe me souviens du jour où nos chemins se sont croisés. Ce jour-là, l'univers m'a offert le plus beau cadeau de ma vie : toi.\n\nDepuis, chaque journée est une nouvelle page de notre belle histoire. Une histoire faite de complicité, de fous rires, de larmes de joie et d'un amour qui grandit un peu plus chaque jour.\n\nTu es ma maison, mon ancre, ma boussole. Peu importe où la vie nous mène, tant que c'est avec toi.\n\nJe t'aime infiniment.",
]


def generate_timeline(partner1="Toi", partner2="Moi"):
    memories = random.sample(SWEET_MEMORIES, min(5, len(SWEET_MEMORIES)))
    base_year = 2022
    events = []
    for i, m in enumerate(memories):
        events.append(
            {
                "date": f"{random.randint(1,28):02d}/{random.randint(1,12):02d}/{base_year + i // 3}",
                "title": m["title"],
                "description": m["text"],
            }
        )
    return events


def generate_love_reasons(count=8):
    return random.sample(LOVE_REASONS, min(count, len(LOVE_REASONS)))


def generate_letter():
    return random.choice(ROMANTIC_LETTERS)


def generate_full_story(data=None):
    p1 = (data or {}).get("partner1", "Mon amour")
    p2 = (data or {}).get("partner2", "Moi")
    start = (data or {}).get("startDate", "2022-01-01")

    return {
        "partner1": p1,
        "partner2": p2,
        "startDate": start,
        "sections": {
            "timeline": {"enabled": True, "events": generate_timeline(p1, p2)},
            "gallery": {"enabled": True, "photos": []},
            "counter": {"enabled": True},
            "letter": {"enabled": True, "content": generate_letter()},
            "loveReasons": {
                "enabled": True,
                "reasons": generate_love_reasons(8),
            },
            "audio": {"enabled": False, "url": ""},
        },
    }


def improve_text(text, style="romantic"):
    prefixes = [
        "Avec tout l'amour du monde, ",
        "Du plus profond de mon cœur, ",
        "Les mots ne suffisent pas, mais ",
        "Comme une étoile dans la nuit, ",
    ]
    suffixes = [
        " Et chaque jour, cet amour grandit encore.",
        " Tu es et tu resteras ma plus belle aventure.",
        " Mon cœur t'appartient, aujourd'hui et pour toujours.",
        " Rien ni personne ne pourra changer ce que je ressens pour toi.",
    ]
    return random.choice(prefixes) + text.strip() + random.choice(suffixes)


# ─── API ROUTES ───────────────────────────────────────────────


@app.route("/api/stories", methods=["POST"])
def create_story():
    data = request.json or {}
    slug = generate_slug()

    story = {
        "slug": slug,
        "partner1": data.get("partner1", ""),
        "partner2": data.get("partner2", ""),
        "startDate": data.get("startDate", ""),
        "sections": data.get("sections", {}),
        "theme": data.get("theme", "rose"),
        "isPublic": True,
        "createdAt": now_iso(),
        "updatedAt": now_iso(),
    }

    # Auto-generate if empty/missing sections
    if not story["sections"]:
        generated = generate_full_story(data)
        story["sections"] = generated["sections"]
        if not story["partner1"]:
            story["partner1"] = generated["partner1"]
        if not story["partner2"]:
            story["partner2"] = generated["partner2"]
        if not story["startDate"]:
            story["startDate"] = generated["startDate"]

    stories_col.insert_one(story)
    story.pop("_id", None)
    return jsonify({"success": True, "story": story}), 201


@app.route("/api/stories/<slug>", methods=["GET"])
def get_story(slug):
    story = stories_col.find_one({"slug": slug})
    if not story:
        return jsonify({"error": "Histoire introuvable"}), 404

    # Track visit
    visits_col.insert_one(
        {
            "slug": slug,
            "timestamp": now_iso(),
            "userAgent": request.headers.get("User-Agent", ""),
            "ip": request.remote_addr,
        }
    )

    story.pop("_id", None)
    return jsonify({"story": story})


@app.route("/api/stories/<slug>", methods=["PUT"])
def update_story(slug):
    data = request.json or {}
    update = {"updatedAt": now_iso()}

    for field in ["partner1", "partner2", "startDate", "sections", "theme", "isPublic"]:
        if field in data:
            update[field] = data[field]

    result = stories_col.update_one({"slug": slug}, {"$set": update})
    if result.matched_count == 0:
        return jsonify({"error": "Histoire introuvable"}), 404

    story = stories_col.find_one({"slug": slug})
    story.pop("_id", None)
    return jsonify({"success": True, "story": story})


@app.route("/api/stories/<slug>/stats", methods=["GET"])
def get_story_stats(slug):
    story = stories_col.find_one({"slug": slug})
    if not story:
        return jsonify({"error": "Histoire introuvable"}), 404

    total_visits = visits_col.count_documents({"slug": slug})
    recent_visits = list(
        visits_col.find({"slug": slug}).sort("timestamp", -1).limit(50)
    )
    for v in recent_visits:
        v.pop("_id", None)

    return jsonify({"totalVisits": total_visits, "recentVisits": recent_visits})


@app.route("/api/generate", methods=["POST"])
def generate_content():
    data = request.json or {}
    action = data.get("action", "full")

    if action == "full":
        result = generate_full_story(data)
        return jsonify({"success": True, "generated": result})

    elif action == "timeline":
        events = generate_timeline(
            data.get("partner1", "Toi"), data.get("partner2", "Moi")
        )
        return jsonify({"success": True, "events": events})

    elif action == "letter":
        letter = generate_letter()
        return jsonify({"success": True, "letter": letter})

    elif action == "reasons":
        reasons = generate_love_reasons(data.get("count", 8))
        return jsonify({"success": True, "reasons": reasons})

    elif action == "improve":
        text = data.get("text", "")
        improved = improve_text(text)
        return jsonify({"success": True, "improved": improved})

    return jsonify({"error": "Action inconnue"}), 400


@app.route("/api/upload", methods=["POST"])
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "Aucun fichier"}), 400

    f = request.files["file"]
    ext = f.filename.rsplit(".", 1)[-1] if "." in f.filename else "bin"
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    f.save(filepath)

    return jsonify({"success": True, "url": f"/api/uploads/{filename}"})


@app.route("/api/uploads/<filename>")
def serve_upload(filename):
    return send_from_directory(UPLOAD_DIR, filename)


@app.route("/api/stories/list", methods=["GET"])
def list_stories():
    stories = list(stories_col.find().sort("createdAt", -1).limit(50))
    for s in stories:
        s.pop("_id", None)
    return jsonify({"stories": stories})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

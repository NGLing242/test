import os
import json
import uuid
import sqlite3
import random
from datetime import datetime
from flask import Flask, render_template, request, jsonify, redirect, url_for, send_from_directory
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.secret_key = os.urandom(24)

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lovehub.db')

# ── Fallback romantic messages ──────────────────────────────────────────────

FALLBACK_INTROS = [
    "Quelqu'un a quelque chose à te dire…",
    "Ce message a été écrit avec le cœur…",
    "Prends une grande inspiration… et lis ce qui suit.",
    "Il y a des mots qui attendent d'être lus par toi…",
    "Quelqu'un pense à toi plus que tu ne le crois…",
]

FALLBACK_MESSAGES = [
    [
        "Depuis que tu es entré(e) dans ma vie, plus rien n'est pareil.",
        "Chaque moment passé avec toi est un souvenir que je chéris.",
        "Tu as cette lumière qui rend tout plus beau autour de toi.",
    ],
    [
        "Je ne sais pas comment te le dire autrement…",
        "Mon cœur bat un peu plus fort quand tu es là.",
        "Tu es la personne à qui je pense en premier le matin.",
    ],
    [
        "Il y a des regards qui disent plus que mille mots.",
        "Le tien me fait perdre tous mes moyens.",
        "J'aimerais que chaque jour commence avec ton sourire.",
    ],
    [
        "Parfois, les plus belles histoires commencent par un simple aveu.",
        "Tu fais battre mon cœur comme personne d'autre.",
        "Chaque seconde loin de toi me semble une éternité.",
    ],
]

FALLBACK_FINALS = [
    "Je t'aime. Simplement, sincèrement, profondément.",
    "Tu es la plus belle chose qui me soit arrivée.",
    "Mon cœur est à toi, si tu veux bien l'accepter.",
    "Je voulais juste que tu saches… tu comptes énormément pour moi.",
    "Accepterais-tu de faire partie de mon histoire ?",
]

REJECT_RESPONSES = [
    {"message": "Hmm… tu es sûr(e) ? Relis peut-être une dernière fois… 💕", "type": "doux"},
    {"message": "Ok mais… imagine un monde sans cette personne qui t'aime. Triste non ? 😄", "type": "humoristique"},
    {"message": "Cette personne a mis tout son cœur dans ces mots. Ça mérite au moins une chance… 🥺", "type": "emotionnel"},
    {"message": "Tu es vraiment sûr(e) de vouloir refuser ? C'est ta dernière chance de changer d'avis…", "type": "confirmation"},
    {"message": "D'accord, ton choix est respecté. Merci d'avoir pris le temps de lire. 🤍", "type": "validation"},
]


# ── Database ────────────────────────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript('''
        CREATE TABLE IF NOT EXISTS confessions (
            id TEXT PRIMARY KEY,
            author_name TEXT NOT NULL,
            recipient_name TEXT,
            intro_message TEXT,
            messages TEXT,
            final_message TEXT,
            images TEXT,
            created_at TEXT NOT NULL,
            view_count INTEGER DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS responses (
            id TEXT PRIMARY KEY,
            confession_id TEXT NOT NULL,
            accepted INTEGER NOT NULL,
            reject_clicks INTEGER DEFAULT 0,
            responded_at TEXT NOT NULL,
            FOREIGN KEY (confession_id) REFERENCES confessions(id)
        );
        CREATE TABLE IF NOT EXISTS notifications (
            id TEXT PRIMARY KEY,
            confession_id TEXT NOT NULL,
            message TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (confession_id) REFERENCES confessions(id)
        );
    ''')
    conn.commit()
    conn.close()


init_db()


def generate_fallback_messages():
    group = random.choice(FALLBACK_MESSAGES)
    return group


def generate_confession_data(data):
    author = data.get('author_name', '').strip()
    if not author:
        author = 'Quelqu\'un'

    recipient = data.get('recipient_name', '').strip() or None
    intro = data.get('intro_message', '').strip() or random.choice(FALLBACK_INTROS)

    messages_raw = data.get('messages', [])
    if isinstance(messages_raw, str):
        try:
            messages_raw = json.loads(messages_raw)
        except (json.JSONDecodeError, TypeError):
            messages_raw = [m.strip() for m in messages_raw.split('\n') if m.strip()] if messages_raw.strip() else []

    messages = [m for m in messages_raw if m and m.strip()]
    if not messages:
        messages = generate_fallback_messages()

    final = data.get('final_message', '').strip() or random.choice(FALLBACK_FINALS)

    return author, recipient, intro, messages, final


# ── Routes ──────────────────────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/create', methods=['GET'])
def create_page():
    return render_template('create.html')


@app.route('/api/confessions', methods=['POST'])
def create_confession():
    data = request.form.to_dict()
    messages_list = request.form.getlist('messages[]')
    if messages_list:
        data['messages'] = messages_list

    author, recipient, intro, messages, final = generate_confession_data(data)

    # Handle image uploads
    image_filenames = []
    files = request.files.getlist('images')
    for f in files:
        if f and f.filename:
            ext = os.path.splitext(f.filename)[1].lower()
            if ext in ('.jpg', '.jpeg', '.png', '.gif', '.webp'):
                filename = f"{uuid.uuid4().hex}{ext}"
                f.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
                image_filenames.append(filename)

    confession_id = uuid.uuid4().hex[:12]
    now = datetime.utcnow().isoformat()

    conn = get_db()
    conn.execute(
        'INSERT INTO confessions (id, author_name, recipient_name, intro_message, messages, final_message, images, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        (confession_id, author, recipient, intro, json.dumps(messages), final, json.dumps(image_filenames), now)
    )
    conn.commit()
    conn.close()

    return jsonify({
        'success': True,
        'id': confession_id,
        'url': f'/confession/{confession_id}'
    })


@app.route('/confession/<confession_id>')
def view_confession(confession_id):
    conn = get_db()
    row = conn.execute('SELECT * FROM confessions WHERE id = ?', (confession_id,)).fetchone()
    if not row:
        conn.close()
        return render_template('404.html'), 404

    conn.execute('UPDATE confessions SET view_count = view_count + 1 WHERE id = ?', (confession_id,))
    conn.commit()

    confession = dict(row)
    confession['messages'] = json.loads(confession['messages'])
    confession['images'] = json.loads(confession['images'])
    conn.close()

    return render_template('confession.html', confession=confession, reject_responses=REJECT_RESPONSES)


@app.route('/api/confessions/<confession_id>/respond', methods=['POST'])
def respond_confession(confession_id):
    data = request.get_json()
    accepted = data.get('accepted', False)
    reject_clicks = data.get('reject_clicks', 0)

    conn = get_db()
    row = conn.execute('SELECT * FROM confessions WHERE id = ?', (confession_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({'error': 'Confession not found'}), 404

    response_id = uuid.uuid4().hex[:12]
    now = datetime.utcnow().isoformat()

    conn.execute(
        'INSERT INTO responses (id, confession_id, accepted, reject_clicks, responded_at) VALUES (?, ?, ?, ?, ?)',
        (response_id, confession_id, 1 if accepted else 0, reject_clicks, now)
    )

    status = "accepté 💚" if accepted else "décliné 🤍"
    author = row['author_name']
    notif_msg = f"Ta confession a été {status} !"
    notif_id = uuid.uuid4().hex[:12]
    conn.execute(
        'INSERT INTO notifications (id, confession_id, message, created_at) VALUES (?, ?, ?, ?)',
        (notif_id, confession_id, notif_msg, now)
    )

    conn.commit()
    conn.close()

    return jsonify({'success': True, 'accepted': accepted})


@app.route('/dashboard/<confession_id>')
def dashboard(confession_id):
    conn = get_db()
    row = conn.execute('SELECT * FROM confessions WHERE id = ?', (confession_id,)).fetchone()
    if not row:
        conn.close()
        return render_template('404.html'), 404

    confession = dict(row)
    confession['messages'] = json.loads(confession['messages'])
    confession['images'] = json.loads(confession['images'])

    responses = conn.execute('SELECT * FROM responses WHERE confession_id = ? ORDER BY responded_at DESC', (confession_id,)).fetchall()
    notifications = conn.execute('SELECT * FROM notifications WHERE confession_id = ? ORDER BY created_at DESC', (confession_id,)).fetchall()

    conn.close()

    return render_template('dashboard.html', confession=confession, responses=[dict(r) for r in responses], notifications=[dict(n) for n in notifications])


@app.route('/api/reject-response/<int:step>')
def get_reject_response(step):
    if 0 <= step < len(REJECT_RESPONSES):
        return jsonify(REJECT_RESPONSES[step])
    return jsonify(REJECT_RESPONSES[-1])


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

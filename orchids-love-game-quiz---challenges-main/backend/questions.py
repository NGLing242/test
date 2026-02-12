import random

DEFAULT_QUESTIONS = [
    {
        "text": "Où était votre premier baiser ?",
        "category": "romantic",
        "type": "open"
    },
    {
        "text": "Quel a été votre premier fou rire ensemble ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Quel est votre souvenir le plus marquant ensemble ?",
        "category": "emotional",
        "type": "open"
    },
    {
        "text": "À quel moment l'amour est devenu évident pour toi ?",
        "category": "emotional",
        "type": "open"
    },
    {
        "text": "Quelle est la chanson qui vous représente le mieux ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Quel plat cuisine ton/ta partenaire le mieux ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Quelle est la plus grande peur de ton/ta partenaire ?",
        "category": "emotional",
        "type": "open"
    },
    {
        "text": "Quel est le rêve de voyage de ton/ta partenaire ?",
        "category": "romantic",
        "type": "open"
    },
    {
        "text": "Quelle est la qualité que tu préfères chez ton/ta partenaire ?",
        "category": "emotional",
        "type": "open"
    },
    {
        "text": "Quel est votre film ou série préféré(e) à regarder ensemble ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Quel surnom donnes-tu à ton/ta partenaire ?",
        "category": "romantic",
        "type": "open"
    },
    {
        "text": "Quel est le talent caché de ton/ta partenaire ?",
        "category": "fun",
        "type": "open"
    }
]

EXTRA_GENERATED_QUESTIONS = [
    {
        "text": "Si vous pouviez revivre un seul moment ensemble, lequel serait-ce ?",
        "category": "emotional",
        "type": "open"
    },
    {
        "text": "Quel est le plus beau cadeau que tu aies reçu de ton/ta partenaire ?",
        "category": "romantic",
        "type": "open"
    },
    {
        "text": "Quel est le défaut de ton/ta partenaire que tu trouves adorable ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Quelle est la chose la plus folle que vous ayez faite ensemble ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Si ton/ta partenaire était un animal, lequel serait-il/elle ?",
        "category": "fun",
        "type": "open"
    },
    {
        "text": "Quel est le moment où tu as été le/la plus fier/fière de ton/ta partenaire ?",
        "category": "emotional",
        "type": "open"
    },
    {
        "text": "Quelle est votre tradition de couple préférée ?",
        "category": "romantic",
        "type": "open"
    },
    {
        "text": "Quel est le meilleur conseil que ton/ta partenaire t'a donné ?",
        "category": "emotional",
        "type": "open"
    }
]


def get_default_questions():
    return [dict(q) for q in DEFAULT_QUESTIONS]


def generate_questions(existing_questions=None, count=5):
    """Generate additional questions, avoiding duplicates with existing ones."""
    existing_texts = set()
    if existing_questions:
        existing_texts = {q['text'] for q in existing_questions}

    pool = [q for q in EXTRA_GENERATED_QUESTIONS if q['text'] not in existing_texts]
    pool += [q for q in DEFAULT_QUESTIONS if q['text'] not in existing_texts]

    selected = random.sample(pool, min(count, len(pool)))
    return [dict(q) for q in selected]


def improve_question_text(text):
    """Simple reformulation improvements."""
    improvements = {
        "premier baiser": "Raconte le moment magique de votre premier baiser",
        "premier fou rire": "Décris le moment hilarant de votre premier fou rire ensemble",
        "souvenir marquant": "Quel est ce souvenir inoubliable qui vous lie à jamais ?",
        "l'amour est devenu évident": "Décris ce moment décisif où tu as su que c'était de l'amour",
    }
    for key, improved in improvements.items():
        if key in text.lower():
            return improved
    return text


CHALLENGES = {
    "doux": [
        "Envoie un message vocal à ton/ta partenaire pour lui dire ce que tu aimes chez lui/elle",
        "Écris un petit mot doux et cache-le quelque part où il/elle le trouvera",
        "Fais un câlin de 30 secondes sans parler",
        "Prépare le petit-déjeuner au lit pour ton/ta partenaire",
        "Envoie une photo de vous deux avec un message touchant",
    ],
    "fun": [
        "Planifiez une sortie surprise pour ce week-end",
        "Faites un karaoké ensemble sur votre chanson de couple",
        "Cuisinez un nouveau plat ensemble sans recette",
        "Faites un défi TikTok/Reels ensemble",
        "Jouez à pierre-feuille-ciseaux : le perdant fait un gage choisi par l'autre",
    ],
    "emotional": [
        "Dis 3 qualités que tu admires chez ton/ta partenaire en le/la regardant dans les yeux",
        "Recréez ensemble votre souvenir préféré",
        "Écrivez chacun une lettre à l'autre et lisez-les ensemble",
        "Partagez un rêve que vous n'avez jamais dit à l'autre",
        "Racontez-vous le moment exact où vous êtes tombé(e) amoureux/se",
    ]
}


def get_challenges(score, count=3):
    """Return challenges based on score. Higher score = more emotional challenges."""
    all_challenges = []
    if score >= 80:
        all_challenges = CHALLENGES["emotional"] + CHALLENGES["doux"]
    elif score >= 50:
        all_challenges = CHALLENGES["doux"] + CHALLENGES["fun"]
    else:
        all_challenges = CHALLENGES["fun"] + CHALLENGES["emotional"]

    return random.sample(all_challenges, min(count, len(all_challenges)))


def get_all_challenges():
    return CHALLENGES

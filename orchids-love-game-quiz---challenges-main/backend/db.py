import os
import json
import uuid
from datetime import datetime

DATA_DIR = os.path.join(os.path.dirname(__file__), '..', 'data')
GAMES_FILE = os.path.join(DATA_DIR, 'games.json')
PARTICIPATIONS_FILE = os.path.join(DATA_DIR, 'participations.json')


def _ensure_data_dir():
    os.makedirs(DATA_DIR, exist_ok=True)
    for f in [GAMES_FILE, PARTICIPATIONS_FILE]:
        if not os.path.exists(f):
            with open(f, 'w') as fp:
                json.dump([], fp)


def _read(filepath):
    _ensure_data_dir()
    with open(filepath, 'r') as fp:
        return json.load(fp)


def _write(filepath, data):
    _ensure_data_dir()
    with open(filepath, 'w') as fp:
        json.dump(data, fp, indent=2, default=str)


def generate_id():
    return uuid.uuid4().hex[:12]


# ── Games ──

def create_game(game):
    games = _read(GAMES_FILE)
    game['id'] = generate_id()
    game['created_at'] = datetime.utcnow().isoformat()
    game['share_code'] = uuid.uuid4().hex[:8]
    games.append(game)
    _write(GAMES_FILE, games)
    return game


def get_game(game_id):
    games = _read(GAMES_FILE)
    return next((g for g in games if g['id'] == game_id), None)


def get_game_by_code(code):
    games = _read(GAMES_FILE)
    return next((g for g in games if g.get('share_code') == code), None)


def update_game(game_id, updates):
    games = _read(GAMES_FILE)
    for i, g in enumerate(games):
        if g['id'] == game_id:
            games[i].update(updates)
            _write(GAMES_FILE, games)
            return games[i]
    return None


def list_games():
    return _read(GAMES_FILE)


# ── Participations ──

def create_participation(participation):
    parts = _read(PARTICIPATIONS_FILE)
    participation['id'] = generate_id()
    participation['created_at'] = datetime.utcnow().isoformat()
    parts.append(participation)
    _write(PARTICIPATIONS_FILE, parts)
    return participation


def get_participations_for_game(game_id):
    parts = _read(PARTICIPATIONS_FILE)
    return [p for p in parts if p.get('game_id') == game_id]


def get_participation(part_id):
    parts = _read(PARTICIPATIONS_FILE)
    return next((p for p in parts if p['id'] == part_id), None)

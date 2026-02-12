from flask import Flask, request, jsonify, render_template, redirect, url_for
from flask_cors import CORS
from backend.db import (
    create_game, get_game, get_game_by_code, update_game, list_games,
    create_participation, get_participations_for_game, get_participation, generate_id
)
from backend.questions import (
    get_default_questions, generate_questions, improve_question_text,
    get_challenges, get_all_challenges
)
from backend.scoring import compute_score

app = Flask(
    __name__,
    template_folder='frontend/templates',
    static_folder='frontend/static'
)
CORS(app)


# ── API Routes ──

@app.route('/api/games', methods=['POST'])
def api_create_game():
    data = request.json or {}
    author_name = data.get('author_name', 'Anonyme')
    partner_name = data.get('partner_name', 'Mon amour')
    custom_questions = data.get('questions', [])

    # Build questions list
    questions = get_default_questions()

    if custom_questions:
        for cq in custom_questions:
            cq['id'] = generate_id()
            cq.setdefault('category', 'custom')
            cq.setdefault('type', 'open')
            questions.append(cq)

    # Assign IDs to default questions
    for i, q in enumerate(questions):
        if 'id' not in q:
            q['id'] = generate_id()

    game = create_game({
        'author_name': author_name,
        'partner_name': partner_name,
        'questions': questions,
        'author_answers': data.get('author_answers', {}),
        'status': 'active'
    })

    return jsonify(game), 201


@app.route('/api/games/<game_id>', methods=['GET'])
def api_get_game(game_id):
    game = get_game(game_id)
    if not game:
        return jsonify({'error': 'Quiz non trouvé'}), 404
    return jsonify(game)


@app.route('/api/games/code/<code>', methods=['GET'])
def api_get_game_by_code(code):
    game = get_game_by_code(code)
    if not game:
        return jsonify({'error': 'Quiz non trouvé'}), 404
    # Don't expose author answers to participant
    safe_game = {k: v for k, v in game.items() if k != 'author_answers'}
    return jsonify(safe_game)


@app.route('/api/games/<game_id>/answers', methods=['PUT'])
def api_save_author_answers(game_id):
    data = request.json or {}
    answers = data.get('answers', {})
    updated = update_game(game_id, {'author_answers': answers})
    if not updated:
        return jsonify({'error': 'Quiz non trouvé'}), 404
    return jsonify(updated)


@app.route('/api/games/<game_id>/generate', methods=['POST'])
def api_generate_questions(game_id):
    game = get_game(game_id)
    if not game:
        return jsonify({'error': 'Quiz non trouvé'}), 404

    count = (request.json or {}).get('count', 5)
    new_questions = generate_questions(game.get('questions', []), count)
    for q in new_questions:
        q['id'] = generate_id()

    all_questions = game.get('questions', []) + new_questions
    updated = update_game(game_id, {'questions': all_questions})
    return jsonify({'new_questions': new_questions, 'game': updated})


@app.route('/api/games/<game_id>/improve', methods=['POST'])
def api_improve_questions(game_id):
    game = get_game(game_id)
    if not game:
        return jsonify({'error': 'Quiz non trouvé'}), 404

    questions = game.get('questions', [])
    for q in questions:
        q['text'] = improve_question_text(q['text'])

    updated = update_game(game_id, {'questions': questions})
    return jsonify(updated)


@app.route('/api/games/<game_id>/participate', methods=['POST'])
def api_participate(game_id):
    game = get_game(game_id)
    if not game:
        return jsonify({'error': 'Quiz non trouvé'}), 404

    data = request.json or {}
    participant_name = data.get('name', 'Participant')
    answers = data.get('answers', {})

    # Compute score
    result = compute_score(game.get('author_answers', {}), answers, game.get('questions', []))
    challenges = get_challenges(result['score'])

    participation = create_participation({
        'game_id': game_id,
        'participant_name': participant_name,
        'answers': answers,
        'score': result['score'],
        'details': result['details'],
        'matched': result['matched'],
        'total': result['total'],
        'challenges': challenges
    })

    return jsonify(participation), 201


@app.route('/api/games/<game_id>/results', methods=['GET'])
def api_game_results(game_id):
    game = get_game(game_id)
    if not game:
        return jsonify({'error': 'Quiz non trouvé'}), 404

    participations = get_participations_for_game(game_id)
    return jsonify({
        'game': game,
        'participations': participations,
        'total_participants': len(participations),
        'average_score': round(sum(p.get('score', 0) for p in participations) / len(participations)) if participations else 0
    })


@app.route('/api/games/<game_id>/participants', methods=['GET'])
def api_game_participants(game_id):
    participations = get_participations_for_game(game_id)
    return jsonify(participations)


@app.route('/api/generate-quiz', methods=['POST'])
def api_generate_full_quiz():
    """Generate a complete quiz automatically."""
    data = request.json or {}
    author_name = data.get('author_name', 'Anonyme')
    partner_name = data.get('partner_name', 'Mon amour')

    questions = get_default_questions()
    extra = generate_questions(questions, 5)
    questions += extra

    for q in questions:
        q['id'] = generate_id()

    game = create_game({
        'author_name': author_name,
        'partner_name': partner_name,
        'questions': questions,
        'author_answers': {},
        'status': 'active'
    })

    return jsonify(game), 201


@app.route('/api/participation/<part_id>', methods=['GET'])
def api_get_participation(part_id):
    part = get_participation(part_id)
    if not part:
        return jsonify({'error': 'Participation non trouvée'}), 404
    return jsonify(part)


@app.route('/api/challenges', methods=['GET'])
def api_all_challenges():
    return jsonify(get_all_challenges())


# ── Page Routes ──

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/create')
def create_page():
    return render_template('create.html')


@app.route('/quiz/<code>')
def quiz_page(code):
    return render_template('quiz.html', code=code)


@app.route('/dashboard/<game_id>')
def dashboard_page(game_id):
    return render_template('dashboard.html', game_id=game_id)


@app.route('/results/<participation_id>')
def results_page(participation_id):
    return render_template('results.html', participation_id=participation_id)


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

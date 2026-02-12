def compute_score(author_answers, participant_answers, questions):
    """
    Compare participant answers with author answers.
    For open questions, use simple keyword matching.
    Returns score 0-100 and detailed comparison.
    """
    if not author_answers or not participant_answers:
        return {"score": 0, "details": [], "total": 0, "matched": 0}

    details = []
    matched = 0
    total = len(questions)

    for i, q in enumerate(questions):
        q_id = q.get('id', str(i))
        author_ans = author_answers.get(q_id, "")
        participant_ans = participant_answers.get(q_id, "")

        similarity = _compute_similarity(author_ans, participant_ans)
        is_match = similarity >= 0.4

        if is_match:
            matched += 1

        details.append({
            "question": q.get('text', ''),
            "question_id": q_id,
            "author_answer": author_ans,
            "participant_answer": participant_ans,
            "similarity": round(similarity * 100),
            "match": is_match
        })

    score = round((matched / total) * 100) if total > 0 else 0

    return {
        "score": score,
        "details": details,
        "total": total,
        "matched": matched
    }


def _compute_similarity(text1, text2):
    """Simple word-overlap similarity."""
    if not text1 or not text2:
        return 0.0

    words1 = set(text1.lower().strip().split())
    words2 = set(text2.lower().strip().split())

    # Remove common French stop words
    stop_words = {'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'et',
                  'en', 'à', 'au', 'aux', 'ce', 'ces', 'son', 'sa', 'ses',
                  'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'que', 'qui',
                  'est', 'sont', 'a', 'ont', 'pour', 'par', 'sur', 'dans',
                  'avec', 'nous', 'vous', 'ils', 'elles', 'je', 'tu', 'il',
                  'elle', 'on', 'ne', 'pas', 'plus', 'très', 'bien'}

    words1 = words1 - stop_words
    words2 = words2 - stop_words

    if not words1 or not words2:
        # If after removing stop words nothing left, do exact match
        return 1.0 if text1.lower().strip() == text2.lower().strip() else 0.0

    intersection = words1 & words2
    union = words1 | words2

    return len(intersection) / len(union) if union else 0.0

import math
import re
from collections import Counter

def tokenize(text):
    if not text:
        return []
    # Lowercase and extract alphanumeric words
    words = re.findall(r'\w+', text.lower())
    # Remove common English stop words
    stopwords = {
        'a', 'an', 'the', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'of',
        'is', 'it', 'this', 'that', 'was', 'were', 'my', 'your', 'his', 'her', 'their',
        'found', 'lost', 'near', 'inside', 'outside', 'kept', 'left', 'desk', 'table'
    }
    return [w for w in words if w not in stopwords and len(w) > 1]

def compute_tf(tokens):
    tf = Counter(tokens)
    num_tokens = len(tokens)
    if num_tokens == 0:
        return {}
    return {word: count / num_tokens for word, count in tf.items()}

def cosine_similarity(text1, text2):
    tokens1 = tokenize(text1)
    tokens2 = tokenize(text2)

    if not tokens1 or not tokens2:
        return 0.0

    # Build term frequencies
    tf1 = compute_tf(tokens1)
    tf2 = compute_tf(tokens2)

    # Vocabulary of both texts
    vocab = set(tf1.keys()).union(set(tf2.keys()))

    # Compute IDF over the 2 documents
    idf = {}
    for word in vocab:
        doc_count = (1 if word in tf1 else 0) + (1 if word in tf2 else 0)
        # Smoothing formula log(1 + N/df)
        idf[word] = math.log(1 + 2.0 / doc_count) + 1.0

    # Vector representations (TF * IDF)
    v1 = [tf1.get(w, 0) * idf[w] for w in vocab]
    v2 = [tf2.get(w, 0) * idf[w] for w in vocab]

    # Dot product and magnitudes
    dot_product = sum(a * b for a, b in zip(v1, v2))
    mag1 = math.sqrt(sum(a * a for a in v1))
    mag2 = math.sqrt(sum(b * b for b in v2))

    if mag1 == 0 or mag2 == 0:
        return 0.0

    # Token overlap Jaccard boost for short strings (like item names/brands)
    set1, set2 = set(tokens1), set(tokens2)
    jaccard = len(set1.intersection(set2)) / float(len(set1.union(set2))) if set1.union(set2) else 0.0

    # Blended similarity score (0.7 TF-IDF Cosine + 0.3 Jaccard)
    blended = (0.7 * (dot_product / (mag1 * mag2))) + (0.3 * jaccard)
    return min(1.0, max(0.0, blended))

def text_similarity_percentage(text1, text2):
    if not text1 or not text2:
        return 0.0
    if text1.strip().lower() == text2.strip().lower():
        return 100.0
    sim = cosine_similarity(text1, text2)
    return round(sim * 100.0, 2)

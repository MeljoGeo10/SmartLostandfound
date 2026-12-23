import json
import os
from datetime import datetime
from .text_similarity import text_similarity_percentage
from .image_similarity import get_color_histogram_similarity

# Load weights configuration
CONFIG_PATH = os.path.join(os.path.dirname(__file__), '..', 'config', 'ai_config.json')

def load_config():
    if os.path.exists(CONFIG_PATH):
        with open(CONFIG_PATH, 'r') as f:
            return json.load(f)
    return {
        "weights": {
            "category": 0.20,
            "text_name": 0.15,
            "text_description": 0.20,
            "color": 0.10,
            "brand_model": 0.10,
            "location": 0.10,
            "date": 0.05,
            "image": 0.10
        },
        "thresholds": {
            "strong_match": 90.0,
            "possible_match": 70.0
        }
    }

def calculate_date_similarity(date_str1, date_str2):
    """
    Calculates date proximity score (100% if same day, decaying over time).
    """
    if not date_str1 or not date_str2:
        return 50.0
    try:
        d1 = datetime.strptime(str(date_str1).split('T')[0], '%Y-%m-%d')
        d2 = datetime.strptime(str(date_str2).split('T')[0], '%Y-%m-%d')
        days_diff = abs((d1 - d2).days)
        
        if days_diff == 0:
            return 100.0
        elif days_diff == 1:
            return 90.0
        elif days_diff <= 3:
            return 75.0
        elif days_diff <= 7:
            return 50.0
        elif days_diff <= 14:
            return 30.0
        else:
            return 10.0
    except Exception:
        return 50.0

def calculate_color_similarity(color1, color2):
    if not color1 or not color2:
        return 50.0
    c1, c2 = str(color1).strip().lower(), str(color2).strip().lower()
    if c1 == c2:
        return 100.0
    
    # Partial color overlaps (e.g. 'black/silver' vs 'black')
    parts1 = set(re_split(c1))
    parts2 = set(re_split(c2))
    overlap = parts1.intersection(parts2)
    if overlap:
        return 85.0
    
    # Related color clusters
    similar_groups = [
        {'black', 'dark grey', 'charcoal', 'graphite'},
        {'silver', 'grey', 'gray', 'white', 'metallic'},
        {'navy', 'blue', 'dark blue', 'sky blue'},
        {'brown', 'tan', 'beige', 'khaki', 'dark brown'},
        {'red', 'maroon', 'crimson'},
        {'gold', 'yellow', 'brass'}
    ]
    for group in similar_groups:
        if c1 in group and c2 in group:
            return 75.0
            
    return 20.0

def re_split(s):
    import re
    return [x for x in re.split(r'[\s\/\,\-]+', s) if x]

def calculate_match(lost_item, found_item):
    """
    Calculates weighted similarity score between a LOST item and a FOUND item.
    """
    cfg = load_config()
    weights = cfg['weights']
    thresholds = cfg['thresholds']

    # 1. Category Similarity (20%)
    c1 = str(lost_item.get('category', '')).strip().lower()
    c2 = str(found_item.get('category', '')).strip().lower()
    category_score = 100.0 if (c1 and c2 and c1 == c2) else 0.0

    # 2. Item Name Text Similarity (15%)
    name_score = text_similarity_percentage(
        lost_item.get('item_name', ''),
        found_item.get('item_name', '')
    )

    # 3. Description Text Similarity (20%)
    desc_score = text_similarity_percentage(
        lost_item.get('description', ''),
        found_item.get('description', '')
    )

    # 4. Color Similarity (10%)
    color_score = calculate_color_similarity(
        lost_item.get('color', ''),
        found_item.get('color', '')
    )

    # 5. Brand & Model Similarity (10%)
    brand1 = f"{lost_item.get('brand', '')} {lost_item.get('model', '')}".strip()
    brand2 = f"{found_item.get('brand', '')} {found_item.get('model', '')}".strip()
    brand_score = text_similarity_percentage(brand1, brand2)

    # 6. Location Similarity (10%)
    loc_score = text_similarity_percentage(
        lost_item.get('location', ''),
        found_item.get('location', '')
    )

    # 7. Date Proximity Score (5%)
    date_score = calculate_date_similarity(
        lost_item.get('date', ''),
        found_item.get('date', '')
    )

    # 8. Image Feature Similarity (10%)
    img_score = get_color_histogram_similarity(
        lost_item.get('image_url', ''),
        found_item.get('image_url', '')
    )

    # Calculate Weighted Total Score
    total_score = (
        (category_score * weights['category']) +
        (name_score * weights['text_name']) +
        (desc_score * weights['text_description']) +
        (color_score * weights['color']) +
        (brand_score * weights['brand_model']) +
        (loc_score * weights['location']) +
        (date_score * weights['date']) +
        (img_score * weights['image'])
    )

    total_score = round(total_score, 2)

    # Determine Match Level
    if total_score >= thresholds['strong_match']:
        match_level = "Strong Match"
    elif total_score >= thresholds['possible_match']:
        match_level = "Possible Match"
    else:
        match_level = "Weak Match"

    return {
        "lost_item_id": lost_item.get('item_id'),
        "found_item_id": found_item.get('item_id'),
        "category_score": round(category_score, 2),
        "text_score": round((name_score * 0.43 + desc_score * 0.57), 2),
        "color_score": round(color_score, 2),
        "brand_score": round(brand_score, 2),
        "location_score": round(loc_score, 2),
        "date_score": round(date_score, 2),
        "image_score": round(img_score, 2),
        "total_score": total_score,
        "match_level": match_level,
        "breakdown": {
            "category": round(category_score * weights['category'], 2),
            "name": round(name_score * weights['text_name'], 2),
            "description": round(desc_score * weights['text_description'], 2),
            "color": round(color_score * weights['color'], 2),
            "brand_model": round(brand_score * weights['brand_model'], 2),
            "location": round(loc_score * weights['location'], 2),
            "date": round(date_score * weights['date'], 2),
            "image": round(img_score * weights['image'], 2)
        }
    }

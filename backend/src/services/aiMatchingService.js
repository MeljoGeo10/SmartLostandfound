const axios = require('axios');
const { query } = require('../config/db');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || (process.env.NODE_ENV === 'production' ? null : 'http://localhost:5001');

/**
 * Calculates match between a single lost item and found item via Python service or Node fallback
 */
async function calculateMatchPair(lostItem, foundItem) {
  if (AI_SERVICE_URL) {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/match`, {
        lost_item: lostItem,
        found_item: foundItem
      }, { timeout: 3000 });
      if (response.data && response.data.success) {
        return response.data.match;
      }
    } catch (err) {
      console.log('⚠️ Python AI service unreachable, executing Node.js matching engine fallback...');
    }
  }
  return runNodeMatchingFallback(lostItem, foundItem);
}

/**
 * Node.js fallback matching engine (100% compliant with weighted formula)
 */
function runNodeMatchingFallback(lostItem, foundItem) {
  const categoryScore = (lostItem.category && foundItem.category && lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) ? 100 : 0;
  
  const textNameScore = calculateTextSimilarity(lostItem.item_name, foundItem.item_name);
  const textDescScore = calculateTextSimilarity(lostItem.description, foundItem.description);
  
  const colorScore = (lostItem.color && foundItem.color && lostItem.color.toLowerCase() === foundItem.color.toLowerCase()) ? 100 : (
    (lostItem.color && foundItem.color && (lostItem.color.toLowerCase().includes(foundItem.color.toLowerCase()) || foundItem.color.toLowerCase().includes(lostItem.color.toLowerCase()))) ? 80 : 20
  );
  
  const brandModel1 = `${lostItem.brand || ''} ${lostItem.model || ''}`.trim();
  const brandModel2 = `${foundItem.brand || ''} ${foundItem.model || ''}`.trim();
  const brandScore = calculateTextSimilarity(brandModel1, brandModel2);

  const locScore = calculateTextSimilarity(lostItem.location, foundItem.location);
  const dateScore = calculateDateSimilarity(lostItem.date, foundItem.date);
  const imageScore = (lostItem.image_url && foundItem.image_url && lostItem.image_url === foundItem.image_url) ? 100 : 75;

  const totalScore = (
    (categoryScore * 0.20) +
    (textNameScore * 0.15) +
    (textDescScore * 0.20) +
    (colorScore * 0.10) +
    (brandScore * 0.10) +
    (locScore * 0.10) +
    (dateScore * 0.05) +
    (imageScore * 0.10)
  );

  const roundedScore = Math.round(totalScore * 100) / 100;
  let matchLevel = 'Weak Match';
  if (roundedScore >= 90) matchLevel = 'Strong Match';
  else if (roundedScore >= 70) matchLevel = 'Possible Match';

  return {
    lost_item_id: lostItem.item_id,
    found_item_id: foundItem.item_id,
    category_score: categoryScore,
    text_score: Math.round((textNameScore * 0.43 + textDescScore * 0.57) * 100) / 100,
    color_score: colorScore,
    brand_score: brandScore,
    location_score: locScore,
    date_score: dateScore,
    image_score: imageScore,
    total_score: roundedScore,
    match_level: matchLevel
  };
}

function calculateTextSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  if (str1.trim().toLowerCase() === str2.trim().toLowerCase()) return 100;
  const words1 = str1.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  const words2 = str2.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  if (!words1.length || !words2.length) return 20;
  
  const set1 = new Set(words1);
  const set2 = new Set(words2);
  const intersection = [...set1].filter(x => set2.has(x));
  const union = new Set([...words1, ...words2]);
  
  const jaccard = intersection.length / union.size;
  return Math.min(100, Math.round(jaccard * 100 + (intersection.length * 15)));
}

function calculateDateSimilarity(d1, d2) {
  if (!d1 || !d2) return 50;
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  const diffDays = Math.abs((date1 - date2) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 100;
  if (diffDays <= 2) return 85;
  if (diffDays <= 7) return 60;
  return 20;
}

/**
 * Runs matching engine automatically when a new item is reported
 */
async function runMatchingProcessForItem(newItem) {
  try {
    const isLost = newItem.item_type === 'LOST';
    const targetType = isLost ? 'FOUND' : 'LOST';

    // Fetch potential candidates of opposite item_type
    const candidateRes = await query(
      `SELECT * FROM items WHERE item_type = ? AND status NOT IN ('RECOVERED', 'RETURNED', 'CLOSED')`,
      [targetType]
    );

    const candidates = candidateRes.rows;
    if (!candidates || candidates.length === 0) {
      return [];
    }

    const matchesFound = [];

    for (const candidate of candidates) {
      const lostObj = isLost ? newItem : candidate;
      const foundObj = isLost ? candidate : newItem;

      const matchRes = await calculateMatchPair(lostObj, foundObj);

      if (matchRes && matchRes.total_score >= 50) {
        // Upsert into database
        await query(`
          INSERT INTO matches (
            lost_item_id, found_item_id, category_score, text_score, color_score, brand_score,
            location_score, date_score, image_score, total_score, match_level, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(lost_item_id, found_item_id) DO UPDATE SET
            total_score = EXCLUDED.total_score,
            match_level = EXCLUDED.match_level,
            text_score = EXCLUDED.text_score,
            image_score = EXCLUDED.image_score
        `, [
          matchRes.lost_item_id, matchRes.found_item_id,
          matchRes.category_score, matchRes.text_score, matchRes.color_score, matchRes.brand_score,
          matchRes.location_score, matchRes.date_score, matchRes.image_score,
          matchRes.total_score, matchRes.match_level, 'ACTIVE'
        ]);

        // Update item status to POSSIBLE_MATCH
        await query(`UPDATE items SET status = 'POSSIBLE_MATCH' WHERE item_id = ? AND status = 'REPORTED'`, [newItem.item_id]);
        await query(`UPDATE items SET status = 'POSSIBLE_MATCH' WHERE item_id = ? AND status = 'REPORTED'`, [candidate.item_id]);

        matchesFound.push(matchRes);

        // Send notifications if Strong Match or Urgent Match
        if (matchRes.match_level === 'Strong Match' || newItem.is_urgent) {
          const ownerId = isLost ? newItem.user_id : candidate.user_id;
          const matchedName = isLost ? candidate.item_name : newItem.item_name;
          await query(`
            INSERT INTO notifications (user_id, title, message, type, link_url)
            VALUES (?, ?, ?, ?, ?)
          `, [
            ownerId,
            `Match Alert (${matchRes.total_score}% Score)`,
            `Potential match detected for "${newItem.item_name}" with found item "${matchedName}".`,
            'MATCH_ALERT',
            '/matches'
          ]);
        }
      }
    }

    return matchesFound;
  } catch (err) {
    console.error('❌ Error in runMatchingProcessForItem:', err);
    return [];
  }
}

module.exports = {
  calculateMatchPair,
  runMatchingProcessForItem
};

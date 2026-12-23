const { query } = require('../config/db');

/**
 * Submit a Claim for an Item
 */
async function submitClaim(req, res) {
  try {
    const { item_id, answers, comments } = req.body;

    if (!item_id) {
      return res.status(400).json({ success: false, message: 'Item ID is required to submit a claim.' });
    }

    // Check item existence
    const itemRes = await query('SELECT * FROM items WHERE item_id = ?', [item_id]);
    if (itemRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const item = itemRes.rows[0];

    if (item.status === 'RECOVERED' || item.status === 'CLAIMED' || item.status === 'RETURNED') {
      return res.status(400).json({ success: false, message: 'This item has already been recovered/claimed.' });
    }

    // Check duplicate claim by same user
    const existingClaim = await query('SELECT claim_id FROM claims WHERE item_id = ? AND claimant_id = ? AND status NOT IN ("REJECTED")', [item_id, req.user.user_id]);
    if (existingClaim.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'You have already submitted an active claim for this item.' });
    }

    // Process Verification Questions and Calculate Verification Score
    let parsedAnswers = {};
    if (typeof answers === 'string') {
      try { parsedAnswers = JSON.parse(answers); } catch (e) { parsedAnswers = {}; }
    } else if (typeof answers === 'object' && answers !== null) {
      parsedAnswers = answers;
    }

    // Fetch official hidden answers from database
    const vqRes = await query('SELECT question_id, question, correct_answer FROM verification_questions WHERE item_id = ?', [item_id]);
    const officialVQs = vqRes.rows;

    let totalScore = 0;
    let questionsCount = officialVQs.length;

    if (questionsCount > 0) {
      let matchedCount = 0;
      for (const vq of officialVQs) {
        const userAns = (parsedAnswers[vq.question_id] || parsedAnswers[String(vq.question_id)] || '').toString().trim().toLowerCase();
        const correctAns = (vq.correct_answer || '').toString().trim().toLowerCase();

        if (userAns && correctAns) {
          if (userAns === correctAns) {
            matchedCount += 1.0;
          } else {
            // Fuzzy word overlap matching score
            const userWords = new Set(userAns.split(/\W+/).filter(w => w.length > 2));
            const correctWords = new Set(correctAns.split(/\W+/).filter(w => w.length > 2));
            const common = [...userWords].filter(x => correctWords.has(x));
            if (common.length > 0) {
              matchedCount += 0.75;
            }
          }
        }
      }
      totalScore = Math.round((matchedCount / questionsCount) * 100);
    } else {
      totalScore = 85.0; // Default baseline if owner set no verification questions
    }

    const verificationStatus = totalScore >= 70 ? 'PASSED' : 'MANUAL_REVIEW';
    const proof_image = req.file ? `/uploads/${req.file.filename}` : null;

    // Create claim entry
    const claimRes = await query(`
      INSERT INTO claims (
        item_id, claimant_id, answers_json, verification_score, verification_status,
        proof_image, comments, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')
    `, [
      item_id,
      req.user.user_id,
      JSON.stringify(parsedAnswers),
      totalScore,
      verificationStatus,
      proof_image,
      comments || '',
    ]);

    const claimId = claimRes.insertId || (await query('SELECT claim_id FROM claims WHERE claimant_id = ? ORDER BY claim_id DESC LIMIT 1', [req.user.user_id])).rows[0].claim_id;

    // Update item status to CLAIM_SUBMITTED
    await query(`UPDATE items SET status = 'CLAIM_SUBMITTED' WHERE item_id = ?`, [item_id]);

    // Send notifications to item owner and staff
    await query(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Claim Submitted for Your Item', 'A student has submitted an ownership claim for item #${item_id}. Admin/Staff review pending.', 'CLAIM_UPDATE', '/claims')
    `, [item.user_id]);

    return res.status(201).json({
      success: true,
      message: 'Claim submitted successfully! Verification score calculated.',
      claim_id: claimId,
      verification_score: totalScore,
      verification_status: verificationStatus
    });

  } catch (err) {
    console.error('Submit Claim Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to submit ownership claim.' });
  }
}

/**
 * Get claims list (User sees their claims, Admin/Staff sees all claims)
 */
async function getClaims(req, res) {
  try {
    const isStaffOrAdmin = req.user.role === 'ADMIN' || req.user.role === 'STAFF';
    let sql = `
      SELECT c.*, 
        i.item_name, i.category, i.item_type, i.image_url, i.location, i.is_urgent,
        u_claimant.name as claimant_name, u_claimant.email as claimant_email, u_claimant.phone as claimant_phone, u_claimant.student_staff_id as claimant_code,
        u_owner.name as owner_name, u_owner.email as owner_email
      FROM claims c
      JOIN items i ON c.item_id = i.item_id
      JOIN users u_claimant ON c.claimant_id = u_claimant.user_id
      JOIN users u_owner ON i.user_id = u_owner.user_id
    `;
    const params = [];

    if (!isStaffOrAdmin) {
      sql += ` WHERE c.claimant_id = ? OR i.user_id = ?`;
      params.push(req.user.user_id, req.user.user_id);
    }

    sql += ` ORDER BY c.created_at DESC`;

    const result = await query(sql, params);

    // Fetch official verification questions for each claim if admin/staff
    const claims = result.rows;
    if (isStaffOrAdmin) {
      for (let claim of claims) {
        const vq = await query('SELECT question_id, question, correct_answer FROM verification_questions WHERE item_id = ?', [claim.item_id]);
        claim.official_verification_questions = vq.rows;
        try {
          claim.parsed_answers = typeof claim.answers_json === 'string' ? JSON.parse(claim.answers_json) : claim.answers_json;
        } catch (e) {
          claim.parsed_answers = {};
        }
      }
    }

    return res.json({ success: true, count: claims.length, claims });

  } catch (err) {
    console.error('Get Claims Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve claims.' });
  }
}

/**
 * Approve Claim (Admin / Staff feature)
 */
async function approveClaim(req, res) {
  try {
    const claimId = req.params.id;
    const { admin_notes, handover_location } = req.body;

    const claimRes = await query('SELECT c.*, i.user_id as owner_id FROM claims c JOIN items i ON c.item_id = i.item_id WHERE c.claim_id = ?', [claimId]);
    if (claimRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Claim record not found.' });
    }

    const claim = claimRes.rows[0];

    // 1. Update Claim Status to APPROVED
    await query(`
      UPDATE claims 
      SET status = 'APPROVED', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP, admin_notes = ?
      WHERE claim_id = ?
    `, [req.user.user_id, admin_notes || 'Ownership verified and approved by staff.', claimId]);

    // 2. Update Item Status to RECOVERED / CLAIMED
    await query(`UPDATE items SET status = 'RECOVERED' WHERE item_id = ?`, [claim.item_id]);

    // 3. Create Recovery Record
    await query(`
      INSERT INTO recovery_records (
        item_id, owner_id, recovered_by, handover_notes, location_handed_over, status
      ) VALUES (?, ?, ?, ?, ?, 'COMPLETED')
    `, [
      claim.item_id,
      claim.claimant_id,
      req.user.user_id,
      admin_notes || 'Verified claim approved & item returned to student.',
      handover_location || 'Security & Student Affairs Office'
    ]);

    // 4. Send Approval Notification to Claimant
    await query(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Claim Approved! 🎉', 'Your ownership claim for item #${claim.item_id} has been APPROVED. Please visit Student Affairs Office to collect your item.', 'SUCCESS', '/claims')
    `, [claim.claimant_id]);

    return res.json({
      success: true,
      message: 'Claim approved successfully! Item status updated to RECOVERED and recovery record generated.'
    });

  } catch (err) {
    console.error('Approve Claim Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to approve claim.' });
  }
}

/**
 * Reject Claim
 */
async function rejectClaim(req, res) {
  try {
    const claimId = req.params.id;
    const { admin_notes } = req.body;

    const claimRes = await query('SELECT * FROM claims WHERE claim_id = ?', [claimId]);
    if (claimRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Claim not found.' });
    }

    const claim = claimRes.rows[0];

    await query(`
      UPDATE claims 
      SET status = 'REJECTED', reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP, admin_notes = ?
      WHERE claim_id = ?
    `, [req.user.user_id, admin_notes || 'Verification answers did not match.', claimId]);

    // Revert item status to REPORTED or POSSIBLE_MATCH
    await query(`UPDATE items SET status = 'POSSIBLE_MATCH' WHERE item_id = ?`, [claim.item_id]);

    // Send Rejection Notification
    await query(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Claim Status Update', 'Your claim for item #${claim.item_id} was reviewed and could not be approved due to verification mismatch.', 'INFO', '/claims')
    `, [claim.claimant_id]);

    return res.json({ success: true, message: 'Claim rejected.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to reject claim.' });
  }
}

module.exports = {
  submitClaim,
  getClaims,
  approveClaim,
  rejectClaim
};

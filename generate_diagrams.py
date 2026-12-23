#!/usr/bin/env python3
"""
generate_diagrams.py
Generates clean, professional academic diagrams for Smart Lost & Found Project Report.
Uses matplotlib to produce high-resolution publication-quality PNG diagrams:
- Figure 2.1: Use Case Diagram
- Figure 2.2: Sequence Diagram
- Figure 2.3: Activity Diagram
- Figure 2.4: Data Flow Diagram (DFD Level 1)
- Figure 5.1: System Architecture Diagram
- Figure 5.2: Entity-Relationship (ER) Diagram
"""

import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

DIAGRAM_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "diagrams")
os.makedirs(DIAGRAM_DIR, exist_ok=True)

def draw_system_architecture():
    fig, ax = plt.subplots(figsize=(10, 7), dpi=300)
    ax.axis('off')
    
    # Title
    ax.text(5, 6.7, "Smart Lost & Found - Multi-Tier System Architecture", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#1e293b')
    
    # Layers
    layers = [
        ("Presentation Layer (Client SPA)", 5.6, "#dbeafe", "#1e40af", 
         ["React 18 Single Page App", "Tailwind CSS Styling", "Lucide React Icons", "Chart.js Analytics", "Axios HTTP Client"]),
        ("API Gateway & Application Logic Layer", 4.1, "#e0e7ff", "#3730a3", 
         ["Node.js Express REST API (:5000)", "JWT Authentication & bcryptjs", "Role-Based Access Control (RBAC)", "Multer File Storage Engine"]),
        ("AI Similarity Heuristics Microservice", 2.6, "#fef3c7", "#92400e", 
         ["Python 3 Microservice (:5001)", "TF-IDF Vector Space Cosine Similarity", "HSV/RGB Color Histogram Distance", "Weighted Multi-Attribute Scoring Engine"]),
        ("Persistence & Database Layer", 1.1, "#dcfce7", "#166534", 
         ["SQLite3 Relational DB (Production/Dev)", "PostgreSQL Schema & DDL Scripts", "Local File Storage (Image Uploads)", "ACID Transactional Integrity"])
    ]
    
    for title, y, bg, border, items in layers:
        rect = patches.FancyBboxPatch((0.8, y - 0.5), 8.4, 1.0, boxstyle="round,pad=0.1,rounding_size=0.15",
                                      facecolor=bg, edgecolor=border, linewidth=1.5)
        ax.add_patch(rect)
        ax.text(1.0, y + 0.35, title, fontsize=11, fontweight='bold', color=border)
        
        # Draw items
        x_start = 1.0
        for item in items:
            box = patches.FancyBboxPatch((x_start, y - 0.35), 1.5, 0.5, boxstyle="square,pad=0.05",
                                         facecolor="white", edgecolor=border, linewidth=0.8)
            ax.add_patch(box)
            ax.text(x_start + 0.75, y - 0.1, item, fontsize=7.5, ha='center', va='center', color='#334155', wrap=True)
            x_start += 1.62

    # Draw vertical connecting arrows
    arrow_props = dict(facecolor='#64748b', edgecolor='#64748b', width=1.5, headwidth=6, shrink=0.1)
    ax.annotate('', xy=(5.0, 5.0), xytext=(5.0, 4.7), arrowprops=arrow_props)
    ax.annotate('', xy=(5.0, 4.7), xytext=(5.0, 5.0), arrowprops=arrow_props)
    
    ax.annotate('', xy=(5.0, 3.5), xytext=(5.0, 3.2), arrowprops=arrow_props)
    ax.annotate('', xy=(5.0, 3.2), xytext=(5.0, 3.5), arrowprops=arrow_props)
    
    ax.annotate('', xy=(5.0, 2.0), xytext=(5.0, 1.7), arrowprops=arrow_props)
    ax.annotate('', xy=(5.0, 1.7), xytext=(5.0, 2.0), arrowprops=arrow_props)
    
    ax.set_xlim(0, 10)
    ax.set_ylim(0.2, 7.2)
    plt.tight_layout()
    out = os.path.join(DIAGRAM_DIR, "fig5_1_system_architecture.png")
    plt.savefig(out, dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved:", out)

def draw_use_case():
    fig, ax = plt.subplots(figsize=(11, 7.5), dpi=300)
    ax.axis('off')
    
    ax.text(5.5, 7.2, "Smart Lost & Found - System Use Case Diagram", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#1e293b')
    
    # Boundary
    boundary = patches.FancyBboxPatch((2.6, 0.4), 5.8, 6.4, boxstyle="round,pad=0.1",
                                      facecolor="#f8fafc", edgecolor="#94a3b8", linewidth=1.5, linestyle='--')
    ax.add_patch(boundary)
    ax.text(5.5, 6.6, "Smart Lost & Found System Boundary", ha='center', fontsize=10, fontweight='bold', color='#475569')

    # Actors
    actors = [
        ("Student / User\n(Student Role)", 1.2, 5.0, "#0284c7"),
        ("Campus Staff\n(Moderator)", 1.2, 2.2, "#4f46e5"),
        ("System Admin\n(Administrator)", 9.5, 3.6, "#9333ea")
    ]
    for name, x, y, col in actors:
        circle = patches.Circle((x, y + 0.35), 0.22, facecolor="white", edgecolor=col, linewidth=2)
        ax.add_patch(circle)
        # body stick
        ax.plot([x, x], [y + 0.13, y - 0.25], color=col, linewidth=2)
        ax.plot([x - 0.25, x + 0.25], [y + 0.0, y + 0.0], color=col, linewidth=2)
        ax.plot([x, x - 0.2], [y - 0.25, y - 0.55], color=col, linewidth=2)
        ax.plot([x, x + 0.2], [y - 0.25, y - 0.55], color=col, linewidth=2)
        ax.text(x, y - 0.75, name, ha='center', va='top', fontsize=8.5, fontweight='bold', color=col)

    # Use cases
    use_cases = [
        ("UC1: Register & Authenticate (JWT)", 5.5, 6.0),
        ("UC2: Report Lost Item & Hidden Challenge", 4.3, 5.3),
        ("UC3: Report Found Item & Attach Image", 6.7, 5.3),
        ("UC4: Browse & Filter Item Inventory", 5.5, 4.6),
        ("UC5: View AI Weighted Match Alerts", 4.3, 3.9),
        ("UC6: Submit Ownership Claim & Answer", 6.7, 3.9),
        ("UC7: Review Claims & Verify Answers", 4.3, 2.8),
        ("UC8: Log Physical Handover & Custody", 6.7, 2.8),
        ("UC9: Manage User Accounts & Roles", 4.3, 1.7),
        ("UC10: View Hotspot & Loss Analytics", 6.7, 1.7),
        ("UC11: Re-trigger AI Batch Matching", 5.5, 0.9),
    ]

    uc_patches = {}
    for uc_id, (label, x, y) in enumerate(use_cases):
        ellipse = patches.Ellipse((x, y), 2.2, 0.5, facecolor="#e0f2fe", edgecolor="#0369a1", linewidth=1.2)
        ax.add_patch(ellipse)
        ax.text(x, y, label, ha='center', va='center', fontsize=7.2, fontweight='bold', color='#0f172a')
        uc_patches[uc_id] = (x, y)

    # Actor Connections
    user_links = [0, 1, 2, 3, 4, 5]
    staff_links = [0, 3, 6, 7]
    admin_links = [0, 3, 6, 7, 8, 9, 10]

    for uc_idx in user_links:
        ux, uy = uc_patches[uc_idx]
        ax.plot([1.5, ux - 1.0], [4.8, uy], color='#0284c7', linewidth=1.0, linestyle='-')

    for uc_idx in staff_links:
        ux, uy = uc_patches[uc_idx]
        ax.plot([1.5, ux - 1.0], [2.2, uy], color='#4f46e5', linewidth=1.0, linestyle='-')

    for uc_idx in admin_links:
        ux, uy = uc_patches[uc_idx]
        ax.plot([9.1, ux + 1.0], [3.6, uy], color='#9333ea', linewidth=1.0, linestyle='-')

    ax.set_xlim(0, 11)
    ax.set_ylim(0, 7.5)
    plt.tight_layout()
    out = os.path.join(DIAGRAM_DIR, "fig2_1_use_case_diagram.png")
    plt.savefig(out, dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved:", out)

def draw_sequence_diagram():
    fig, ax = plt.subplots(figsize=(11, 7.5), dpi=300)
    ax.axis('off')
    
    ax.text(5.5, 7.2, "Smart Lost & Found - Sequence Diagram (Item Reporting & Recovery)", 
            ha='center', va='center', fontsize=13, fontweight='bold', color='#1e293b')
    
    lifelines = [
        ("Student / Owner", 1.0, "#0284c7"),
        ("React Frontend", 3.0, "#0891b2"),
        ("Express Backend", 5.0, "#4f46e5"),
        ("AI Microservice", 7.0, "#d97706"),
        ("Database (SQLite/PG)", 9.0, "#16a34a"),
        ("Campus Staff", 10.4, "#9333ea")
    ]
    
    for name, x, col in lifelines:
        box = patches.FancyBboxPatch((x - 0.7, 6.4), 1.4, 0.45, boxstyle="round,pad=0.05",
                                     facecolor="white", edgecolor=col, linewidth=1.5)
        ax.add_patch(box)
        ax.text(x, 6.62, name, ha='center', va='center', fontsize=7.8, fontweight='bold', color=col)
        ax.plot([x, x], [6.4, 0.5], color=col, linestyle='--', linewidth=1.0, alpha=0.7)

    # Messages (y, from_x, to_x, label, return_msg=False)
    messages = [
        (6.0, 1.0, 3.0, "1: Fill Lost Item & Secret Challenge", False),
        (5.5, 3.0, 5.0, "2: POST /api/items/lost", False),
        (5.0, 5.0, 9.0, "3: INSERT items & questions", False),
        (4.5, 5.0, 7.0, "4: POST /batch-match (calculate similarity)", False),
        (4.0, 7.0, 5.0, "5: Return match score (e.g. 94.5%)", True),
        (3.5, 5.0, 9.0, "6: INSERT matches & notifications", False),
        (3.0, 5.0, 3.0, "7: Match notification dispatched", True),
        (2.5, 1.0, 3.0, "8: Claimant submits answer to challenge", False),
        (2.0, 3.0, 5.0, "9: POST /api/claims", False),
        (1.5, 5.0, 10.4, "10: Notify Staff of pending verification", False),
        (1.0, 10.4, 5.0, "11: Inspect answers & approve handover", False),
        (0.6, 5.0, 9.0, "12: UPDATE status='RECOVERED'", False)
    ]
    
    for y, x1, x2, txt, is_ret in messages:
        ls = '--' if is_ret else '-'
        col = '#0284c7' if x1 == 1.0 else ('#d97706' if x1 == 7.0 or x2 == 7.0 else '#4f46e5')
        ax.annotate('', xy=(x2, y), xytext=(x1, y),
                    arrowprops=dict(arrowstyle="->", color=col, linestyle=ls, linewidth=1.2))
        mid_x = (x1 + x2) / 2
        ax.text(mid_x, y + 0.12, txt, ha='center', va='bottom', fontsize=7.2, color='#1e293b',
                bbox=dict(boxstyle="round,pad=0.15", facecolor="#f8fafc", edgecolor="none", alpha=0.9))

    ax.set_xlim(0, 11.2)
    ax.set_ylim(0.2, 7.5)
    plt.tight_layout()
    out = os.path.join(DIAGRAM_DIR, "fig2_2_sequence_diagram.png")
    plt.savefig(out, dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved:", out)

def draw_activity_diagram():
    fig, ax = plt.subplots(figsize=(8, 9), dpi=300)
    ax.axis('off')
    
    ax.text(4.0, 8.7, "Smart Lost & Found - Activity Flow Diagram", 
            ha='center', va='center', fontsize=13, fontweight='bold', color='#1e293b')
    
    # Start Node
    start = patches.Circle((4.0, 8.2), 0.18, facecolor="#0f172a", edgecolor="#0f172a")
    ax.add_patch(start)
    ax.text(4.0, 8.45, "Start", ha='center', fontsize=8, fontweight='bold')
    
    steps = [
        ("Register / Login to Campus Portal", 4.0, 7.5),
        ("Report Lost or Found Item Details", 4.0, 6.7),
        ("AI Weighted Similarity Calculation", 4.0, 5.9),
    ]
    
    for txt, x, y in steps:
        box = patches.FancyBboxPatch((x - 1.8, y - 0.25), 3.6, 0.5, boxstyle="round,pad=0.1",
                                     facecolor="#e0f2fe", edgecolor="#0284c7", linewidth=1.2)
        ax.add_patch(box)
        ax.text(x, y, txt, ha='center', va='center', fontsize=8, fontweight='bold', color='#0f172a')

    # Connecting arrows
    ax.annotate('', xy=(4.0, 7.75), xytext=(4.0, 8.02), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate('', xy=(4.0, 6.95), xytext=(4.0, 7.25), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate('', xy=(4.0, 6.15), xytext=(4.0, 6.45), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.annotate('', xy=(4.0, 5.35), xytext=(4.0, 5.65), arrowprops=dict(arrowstyle="->", lw=1.2))

    # Decision 1: Match Found?
    d1 = patches.Polygon([[4.0, 5.35], [4.9, 4.9], [4.0, 4.45], [3.1, 4.9]], 
                         closed=True, facecolor="#fef3c7", edgecolor="#d97706", linewidth=1.2)
    ax.add_patch(d1)
    ax.text(4.0, 4.9, "Match Score\n>= 70%?", ha='center', va='center', fontsize=7.2, fontweight='bold')

    # No match branch
    ax.annotate('', xy=(1.5, 4.9), xytext=(3.1, 4.9), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.text(2.3, 5.05, "No", fontsize=7.5, fontweight='bold', color="#b45309")
    box_wait = patches.FancyBboxPatch((0.5, 4.0), 2.0, 0.6, boxstyle="round,pad=0.1",
                                      facecolor="#f1f5f9", edgecolor="#64748b", linewidth=1.0)
    ax.add_patch(box_wait)
    ax.text(1.5, 4.3, "Keep Active in\nInventory Queue", ha='center', va='center', fontsize=7.2, color='#334155')

    # Yes match branch
    ax.annotate('', xy=(4.0, 4.05), xytext=(4.0, 4.45), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.text(4.15, 4.25, "Yes", fontsize=7.5, fontweight='bold', color="#15803d")
    
    box_match = patches.FancyBboxPatch((2.2, 3.55), 3.6, 0.5, boxstyle="round,pad=0.1",
                                       facecolor="#e0f2fe", edgecolor="#0284c7", linewidth=1.2)
    ax.add_patch(box_match)
    ax.text(4.0, 3.8, "Generate AI Match & Alert Claimant", ha='center', va='center', fontsize=7.8, fontweight='bold', color='#0f172a')
    
    ax.annotate('', xy=(4.0, 3.15), xytext=(4.0, 3.55), arrowprops=dict(arrowstyle="->", lw=1.2))
    
    box_ans = patches.FancyBboxPatch((2.2, 2.65), 3.6, 0.5, boxstyle="round,pad=0.1",
                                     facecolor="#e0f2fe", edgecolor="#0284c7", linewidth=1.2)
    ax.add_patch(box_ans)
    ax.text(4.0, 2.9, "Claimant Answers Secret Challenge", ha='center', va='center', fontsize=7.8, fontweight='bold', color='#0f172a')

    ax.annotate('', xy=(4.0, 2.25), xytext=(4.0, 2.65), arrowprops=dict(arrowstyle="->", lw=1.2))

    # Decision 2: Staff Verification
    d2 = patches.Polygon([[4.0, 2.25], [4.9, 1.8], [4.0, 1.35], [3.1, 1.8]], 
                         closed=True, facecolor="#fef3c7", edgecolor="#d97706", linewidth=1.2)
    ax.add_patch(d2)
    ax.text(4.0, 1.8, "Staff Verifies\nAnswer?", ha='center', va='center', fontsize=7.2, fontweight='bold')

    # Rejected claim
    ax.annotate('', xy=(1.5, 1.8), xytext=(3.1, 1.8), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.text(2.3, 1.95, "Rejected", fontsize=7.5, fontweight='bold', color="#dc2626")
    box_rej = patches.FancyBboxPatch((0.5, 1.5), 2.0, 0.6, boxstyle="round,pad=0.1",
                                     facecolor="#fee2e2", edgecolor="#dc2626", linewidth=1.0)
    ax.add_patch(box_rej)
    ax.text(1.5, 1.8, "Status='REJECTED'\nClaim Closed", ha='center', va='center', fontsize=7.2, color='#991b1b')

    # Approved claim
    ax.annotate('', xy=(4.0, 0.95), xytext=(4.0, 1.35), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.text(4.15, 1.15, "Approved", fontsize=7.5, fontweight='bold', color="#15803d")

    box_app = patches.FancyBboxPatch((2.2, 0.45), 3.6, 0.5, boxstyle="round,pad=0.1",
                                     facecolor="#dcfce7", edgecolor="#16a34a", linewidth=1.2)
    ax.add_patch(box_app)
    ax.text(4.0, 0.7, "Log Physical Handover & Mark 'RECOVERED'", ha='center', va='center', fontsize=7.8, fontweight='bold', color='#14532d')

    # End Node
    end_outer = patches.Circle((4.0, -0.1), 0.18, facecolor="white", edgecolor="#0f172a", linewidth=1.5)
    end_inner = patches.Circle((4.0, -0.1), 0.12, facecolor="#0f172a", edgecolor="#0f172a")
    ax.add_patch(end_outer)
    ax.add_patch(end_inner)
    ax.annotate('', xy=(4.0, 0.08), xytext=(4.0, 0.45), arrowprops=dict(arrowstyle="->", lw=1.2))
    ax.text(4.0, -0.35, "End", ha='center', fontsize=8, fontweight='bold')

    ax.set_xlim(0, 8)
    ax.set_ylim(-0.5, 9.0)
    plt.tight_layout()
    out = os.path.join(DIAGRAM_DIR, "fig2_3_activity_diagram.png")
    plt.savefig(out, dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved:", out)

def draw_er_diagram():
    fig, ax = plt.subplots(figsize=(11, 7.5), dpi=300)
    ax.axis('off')
    
    ax.text(5.5, 7.2, "Smart Lost & Found - Entity-Relationship (ER) Schema", 
            ha='center', va='center', fontsize=13, fontweight='bold', color='#1e293b')
    
    entities = [
        ("USERS", 1.8, 5.6, ["user_id (PK)", "name, email, phone", "student_staff_id", "password_hash, role", "status, created_at"]),
        ("ITEMS", 5.5, 5.6, ["item_id (PK)", "user_id (FK)", "item_type (LOST/FOUND)", "item_name, category", "color, brand, location", "date, is_urgent, status"]),
        ("CATEGORIES", 9.2, 5.6, ["category_id (PK)", "category_name", "description, status", "created_at"]),
        ("VERIFY_QUESTIONS", 1.8, 2.5, ["question_id (PK)", "item_id (FK)", "question", "correct_answer"]),
        ("MATCHES", 5.5, 2.5, ["match_id (PK)", "lost_item_id (FK)", "found_item_id (FK)", "total_score, match_level", "sub-scores (text, color..)"]),
        ("CLAIMS", 9.2, 2.5, ["claim_id (PK)", "item_id (FK)", "claimant_id (FK)", "answers_json, score", "status, reviewed_by"]),
        ("RECOVERY_LOGS", 5.5, 0.5, ["recovery_id (PK)", "item_id (FK)", "owner_id (FK)", "recovered_by (FK)", "handover_notes, status"])
    ]
    
    centers = {}
    for name, x, y, attrs in entities:
        box = patches.FancyBboxPatch((x - 1.4, y - 0.7), 2.8, 1.4, boxstyle="round,pad=0.08",
                                     facecolor="#f8fafc", edgecolor="#334155", linewidth=1.5)
        ax.add_patch(box)
        header = patches.Rectangle((x - 1.4, y + 0.35), 2.8, 0.35, facecolor="#0284c7", edgecolor="#334155", linewidth=1.0)
        ax.add_patch(header)
        ax.text(x, y + 0.52, name, ha='center', va='center', fontsize=8.5, fontweight='bold', color='white')
        
        attr_text = "\n".join(attrs)
        ax.text(x - 1.25, y + 0.15, attr_text, ha='left', va='top', fontsize=6.8, color='#1e293b', fontfamily='monospace')
        centers[name] = (x, y)

    # Draw relationships
    def link(e1, e2, card1, card2):
        x1, y1 = centers[e1]
        x2, y2 = centers[e2]
        ax.plot([x1, x2], [y1, y2], color='#475569', linewidth=1.2)
        # annotations
        mx, my = (x1 + x2)/2, (y1 + y2)/2
        ax.text(x1 + (x2-x1)*0.2, y1 + (y2-y1)*0.2 + 0.1, card1, fontsize=7.5, fontweight='bold', color='#0284c7')
        ax.text(x2 - (x2-x1)*0.2, y2 - (y2-y1)*0.2 + 0.1, card2, fontsize=7.5, fontweight='bold', color='#0284c7')

    link("USERS", "ITEMS", "1", "N")
    link("ITEMS", "CATEGORIES", "N", "1")
    link("ITEMS", "VERIFY_QUESTIONS", "1", "1..N")
    link("ITEMS", "MATCHES", "1", "N")
    link("ITEMS", "CLAIMS", "1", "N")
    link("ITEMS", "RECOVERY_LOGS", "1", "1")

    ax.set_xlim(0, 11)
    ax.set_ylim(-0.5, 7.5)
    plt.tight_layout()
    out = os.path.join(DIAGRAM_DIR, "fig5_2_er_diagram.png")
    plt.savefig(out, dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved:", out)

def draw_dfd_diagram():
    fig, ax = plt.subplots(figsize=(10, 7), dpi=300)
    ax.axis('off')
    
    ax.text(5.0, 6.7, "Smart Lost & Found - Data Flow Diagram (DFD Level 1)", 
            ha='center', va='center', fontsize=13, fontweight='bold', color='#1e293b')
    
    # External Entities
    ax.add_patch(patches.Rectangle((0.5, 4.5), 1.8, 1.0, facecolor="#e2e8f0", edgecolor="#334155", linewidth=1.5))
    ax.text(1.4, 5.0, "Student / User\n(Reporter/Claimant)", ha='center', va='center', fontsize=7.8, fontweight='bold')
    
    ax.add_patch(patches.Rectangle((7.7, 4.5), 1.8, 1.0, facecolor="#e2e8f0", edgecolor="#334155", linewidth=1.5))
    ax.text(8.6, 5.0, "Campus Staff /\nAdministrator", ha='center', va='center', fontsize=7.8, fontweight='bold')

    # Processes (Circles)
    processes = [
        ("1.0\nItem Report &\nChallenge Setup", 4.0, 5.2),
        ("2.0\nAI Similarity\nEngine Matching", 4.0, 3.4),
        ("3.0\nClaim Review &\nVerification", 4.0, 1.6)
    ]
    for ptxt, px, py in processes:
        circle = patches.Circle((px, py), 0.7, facecolor="#e0f2fe", edgecolor="#0284c7", linewidth=1.5)
        ax.add_patch(circle)
        ax.text(px, py, ptxt, ha='center', va='center', fontsize=7.2, fontweight='bold')

    # Data Stores (Parallel lines)
    stores = [
        ("D1: Items & Questions Store", 6.8, 3.4),
        ("D2: AI Matches & Scores", 1.2, 2.5),
        ("D3: Handover & Recovery Store", 6.8, 1.6)
    ]
    for stxt, sx, sy in stores:
        ax.plot([sx - 1.2, sx + 1.2], [sy + 0.25, sy + 0.25], color="#0f766e", linewidth=1.5)
        ax.plot([sx - 1.2, sx + 1.2], [sy - 0.25, sy - 0.25], color="#0f766e", linewidth=1.5)
        ax.text(sx, sy, stxt, ha='center', va='center', fontsize=7.2, fontweight='bold', color="#0f766e")

    # Connectors
    # User -> P1.0
    ax.annotate('', xy=(3.3, 5.2), xytext=(2.3, 5.2), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(2.8, 5.35, "Item Details", fontsize=6.8, ha='center')

    # P1.0 -> D1
    ax.annotate('', xy=(5.6, 3.6), xytext=(4.7, 5.0), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(5.4, 4.4, "Store Item Record", fontsize=6.8)

    # D1 -> P2.0
    ax.annotate('', xy=(4.7, 3.4), xytext=(5.6, 3.4), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(5.15, 3.55, "Candidate Items", fontsize=6.8, ha='center')

    # P2.0 -> D2
    ax.annotate('', xy=(2.4, 2.7), xytext=(3.3, 3.2), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(2.6, 3.1, "Save Scores", fontsize=6.8)

    # D2 -> User
    ax.annotate('', xy=(1.4, 4.5), xytext=(1.4, 2.8), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(1.1, 3.6, "Match Alert", fontsize=6.8, rotation=90)

    # User -> P3.0
    ax.annotate('', xy=(3.3, 1.6), xytext=(1.4, 4.5), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(2.2, 2.0, "Claim & Answer", fontsize=6.8)

    # P3.0 -> Staff
    ax.annotate('', xy=(7.7, 4.7), xytext=(4.7, 1.8), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(6.0, 2.2, "Pending Claims", fontsize=6.8)

    # Staff -> P3.0
    ax.annotate('', xy=(4.6, 1.4), xytext=(8.0, 4.5), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(6.8, 2.8, "Verification Decision", fontsize=6.8)

    # P3.0 -> D3
    ax.annotate('', xy=(5.6, 1.6), xytext=(4.7, 1.6), arrowprops=dict(arrowstyle="->", lw=1.2, color="#0284c7"))
    ax.text(5.15, 1.75, "Log Recovery", fontsize=6.8, ha='center')

    ax.set_xlim(0, 10)
    ax.set_ylim(0.5, 7.2)
    plt.tight_layout()
    out = os.path.join(DIAGRAM_DIR, "fig2_4_dfd_diagram.png")
    plt.savefig(out, dpi=300, bbox_inches='tight')
    plt.close()
    print("Saved:", out)

if __name__ == "__main__":
    draw_system_architecture()
    draw_use_case()
    draw_sequence_diagram()
    draw_activity_diagram()
    draw_er_diagram()
    draw_dfd_diagram()
    print("All diagrams generated successfully!")

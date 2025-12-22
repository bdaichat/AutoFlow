#!/usr/bin/env python3
"""
AI-Powered Automation Platform API
FastAPI backend with Claude AI for intelligent workflow search and recommendations.
"""

import os
import json
import re
import hashlib
import sqlite3
import uuid
from datetime import datetime
from pathlib import Path
from typing import Optional, List, Dict, Any, Tuple
from collections import defaultdict
import time
import urllib.parse

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException, Query, Request, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel, Field, field_validator
import anthropic

# Initialize FastAPI app
app = FastAPI(
    title="AI-Powered Automation Platform",
    description="Intelligent workflow discovery with natural language search powered by Claude AI",
    version="2.0.0",
)

# Add middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate limiting
rate_limit_storage = defaultdict(list)
MAX_REQUESTS_PER_MINUTE = 60

# Initialize Claude client
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
claude_client = None
if EMERGENT_KEY:
    try:
        claude_client = anthropic.Anthropic(
            api_key=EMERGENT_KEY,
            base_url="https://emergent.api.kindo.ai/v1"
        )
        print(f"Claude client initialized with Emergent key")
    except Exception as e:
        print(f"Failed to initialize Claude client: {e}")

# Database path
DB_PATH = os.environ.get("WORKFLOW_DB_PATH", "/app/database/workflows.db")
WORKFLOWS_DIR = "/app/workflows"


# ==================== PYDANTIC MODELS ====================

class WorkflowSummary(BaseModel):
    id: Optional[int] = None
    filename: str
    name: str
    active: bool = False
    description: str = ""
    trigger_type: str = "Manual"
    complexity: str = "low"
    node_count: int = 0
    integrations: List[str] = []
    tags: List[str] = []
    category: str = "Uncategorized"
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

    @field_validator("active", mode="before")
    @classmethod
    def convert_active(cls, v):
        if isinstance(v, int):
            return bool(v)
        return v


class SearchResponse(BaseModel):
    workflows: List[WorkflowSummary]
    total: int
    page: int
    per_page: int
    pages: int
    query: str
    filters: Dict[str, Any]


class AISearchRequest(BaseModel):
    query: str = Field(..., min_length=3, max_length=500)
    max_results: int = Field(default=10, ge=1, le=50)


class AISearchResponse(BaseModel):
    query: str
    ai_interpretation: str
    suggested_keywords: List[str]
    workflows: List[WorkflowSummary]
    explanation: str
    total_found: int


class WorkflowCompareRequest(BaseModel):
    workflow_ids: List[str] = Field(..., min_items=2, max_items=5)


class UserCollection(BaseModel):
    id: str
    name: str
    description: str = ""
    workflow_filenames: List[str] = []
    created_at: str
    updated_at: str


class StatsResponse(BaseModel):
    total: int
    active: int
    inactive: int
    triggers: Dict[str, int]
    complexity: Dict[str, int]
    total_nodes: int
    unique_integrations: int
    last_indexed: str
    top_integrations: List[Dict[str, Any]] = []


# ==================== DATABASE CLASS ====================

class WorkflowDatabase:
    """SQLite-based workflow database with FTS5 search."""

    def __init__(self, db_path: str):
        self.db_path = db_path
        self.workflows_dir = WORKFLOWS_DIR
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        self.init_database()

    def init_database(self):
        """Initialize database with optimized schema."""
        conn = sqlite3.connect(self.db_path)
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA synchronous=NORMAL")
        conn.execute("PRAGMA cache_size=10000")

        conn.execute("""
            CREATE TABLE IF NOT EXISTS workflows (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                workflow_id TEXT,
                active BOOLEAN DEFAULT 0,
                description TEXT,
                trigger_type TEXT,
                complexity TEXT,
                node_count INTEGER DEFAULT 0,
                integrations TEXT,
                tags TEXT,
                category TEXT DEFAULT 'Uncategorized',
                created_at TEXT,
                updated_at TEXT,
                file_hash TEXT,
                file_size INTEGER,
                analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.execute("""
            CREATE VIRTUAL TABLE IF NOT EXISTS workflows_fts USING fts5(
                filename,
                name,
                description,
                integrations,
                tags,
                content=workflows,
                content_rowid=id
            )
        """)

        # Create indexes
        conn.execute("CREATE INDEX IF NOT EXISTS idx_trigger_type ON workflows(trigger_type)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_complexity ON workflows(complexity)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_active ON workflows(active)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_category ON workflows(category)")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_filename ON workflows(filename)")

        # FTS triggers
        conn.execute("""
            CREATE TRIGGER IF NOT EXISTS workflows_ai AFTER INSERT ON workflows BEGIN
                INSERT INTO workflows_fts(rowid, filename, name, description, integrations, tags)
                VALUES (new.id, new.filename, new.name, new.description, new.integrations, new.tags);
            END
        """)

        conn.execute("""
            CREATE TRIGGER IF NOT EXISTS workflows_ad AFTER DELETE ON workflows BEGIN
                INSERT INTO workflows_fts(workflows_fts, rowid, filename, name, description, integrations, tags)
                VALUES ('delete', old.id, old.filename, old.name, old.description, old.integrations, old.tags);
            END
        """)

        conn.execute("""
            CREATE TRIGGER IF NOT EXISTS workflows_au AFTER UPDATE ON workflows BEGIN
                INSERT INTO workflows_fts(workflows_fts, rowid, filename, name, description, integrations, tags)
                VALUES ('delete', old.id, old.filename, old.name, old.description, old.integrations, old.tags);
                INSERT INTO workflows_fts(rowid, filename, name, description, integrations, tags)
                VALUES (new.id, new.filename, new.name, new.description, new.integrations, new.tags);
            END
        """)

        # User collections table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS user_collections (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT DEFAULT '',
                workflow_filenames TEXT DEFAULT '[]',
                created_at TEXT,
                updated_at TEXT
            )
        """)

        # Workflow analytics table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS workflow_analytics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                event_type TEXT NOT NULL,
                event_data TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()
        conn.close()

    def get_file_hash(self, file_path: str) -> str:
        """Get MD5 hash of file."""
        hash_md5 = hashlib.md5()
        with open(file_path, "rb") as f:
            for chunk in iter(lambda: f.read(4096), b""):
                hash_md5.update(chunk)
        return hash_md5.hexdigest()

    def format_workflow_name(self, filename: str) -> str:
        """Convert filename to readable name."""
        name = filename.replace(".json", "")
        parts = name.split("_")
        if len(parts) > 1 and parts[0].isdigit():
            parts = parts[1:]
        return " ".join(p.capitalize() for p in parts)

    def analyze_workflow_file(self, file_path: str) -> Optional[Dict[str, Any]]:
        """Analyze a workflow file and extract metadata."""
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
        except (json.JSONDecodeError, UnicodeDecodeError):
            return None

        filename = os.path.basename(file_path)
        parent_dir = os.path.basename(os.path.dirname(file_path))
        
        nodes = data.get("nodes", [])
        node_count = len(nodes)
        
        # Determine complexity
        complexity = "low" if node_count <= 5 else "medium" if node_count <= 15 else "high"
        
        # Analyze trigger type and integrations
        trigger_type = "Manual"
        integrations = set()
        
        for node in nodes:
            node_type = node.get("type", "")
            if "webhook" in node_type.lower():
                trigger_type = "Webhook"
            elif "cron" in node_type.lower() or "schedule" in node_type.lower():
                trigger_type = "Scheduled"
            elif "trigger" in node_type.lower() and "manual" not in node_type.lower():
                trigger_type = "Triggered"
            
            # Extract integration name
            if node_type.startswith("n8n-nodes-base."):
                service = node_type.replace("n8n-nodes-base.", "").replace("Trigger", "")
                if service and len(service) > 1:
                    integrations.add(service.capitalize())

        workflow = {
            "filename": filename,
            "name": data.get("name") or self.format_workflow_name(filename),
            "workflow_id": data.get("id", ""),
            "active": data.get("active", False),
            "description": data.get("description", "") or f"Automation workflow with {node_count} nodes",
            "trigger_type": trigger_type,
            "complexity": complexity,
            "node_count": node_count,
            "integrations": list(integrations),
            "tags": [t.get("name", str(t)) if isinstance(t, dict) else str(t) for t in data.get("tags", [])],
            "category": parent_dir,
            "created_at": data.get("createdAt", ""),
            "updated_at": data.get("updatedAt", ""),
            "file_hash": self.get_file_hash(file_path),
            "file_size": os.path.getsize(file_path),
        }
        return workflow

    def index_all_workflows(self, force_reindex: bool = False) -> Dict[str, int]:
        """Index all workflow files."""
        if not os.path.exists(self.workflows_dir):
            return {"processed": 0, "skipped": 0, "errors": 0}

        json_files = list(Path(self.workflows_dir).rglob("*.json"))
        if not json_files:
            return {"processed": 0, "skipped": 0, "errors": 0}

        print(f"Indexing {len(json_files)} workflow files...")
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        stats = {"processed": 0, "skipped": 0, "errors": 0}

        for file_path in json_files:
            filename = file_path.name
            try:
                if not force_reindex:
                    current_hash = self.get_file_hash(str(file_path))
                    cursor = conn.execute("SELECT file_hash FROM workflows WHERE filename = ?", (filename,))
                    row = cursor.fetchone()
                    if row and row["file_hash"] == current_hash:
                        stats["skipped"] += 1
                        continue

                workflow_data = self.analyze_workflow_file(str(file_path))
                if not workflow_data:
                    stats["errors"] += 1
                    continue

                conn.execute("""
                    INSERT OR REPLACE INTO workflows (
                        filename, name, workflow_id, active, description, trigger_type,
                        complexity, node_count, integrations, tags, category, created_at, updated_at,
                        file_hash, file_size, analyzed_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                """, (
                    workflow_data["filename"],
                    workflow_data["name"],
                    workflow_data["workflow_id"],
                    workflow_data["active"],
                    workflow_data["description"],
                    workflow_data["trigger_type"],
                    workflow_data["complexity"],
                    workflow_data["node_count"],
                    json.dumps(workflow_data["integrations"]),
                    json.dumps(workflow_data["tags"]),
                    workflow_data["category"],
                    workflow_data["created_at"],
                    workflow_data["updated_at"],
                    workflow_data["file_hash"],
                    workflow_data["file_size"],
                ))
                stats["processed"] += 1
            except Exception as e:
                print(f"Error processing {file_path}: {e}")
                stats["errors"] += 1

        conn.commit()
        conn.close()
        print(f"Indexing complete: {stats}")
        return stats

    def search_workflows(
        self,
        query: str = "",
        trigger_filter: str = "all",
        complexity_filter: str = "all",
        category_filter: str = "all",
        integration_filter: str = "all",
        active_only: bool = False,
        limit: int = 50,
        offset: int = 0,
    ) -> Tuple[List[Dict], int]:
        """Search workflows with filters."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row

        where_conditions = []
        params = []

        if active_only:
            where_conditions.append("w.active = 1")
        if trigger_filter != "all":
            where_conditions.append("w.trigger_type = ?")
            params.append(trigger_filter)
        if complexity_filter != "all":
            where_conditions.append("w.complexity = ?")
            params.append(complexity_filter)
        if category_filter != "all":
            where_conditions.append("w.category = ?")
            params.append(category_filter)
        if integration_filter != "all":
            where_conditions.append("w.integrations LIKE ?")
            params.append(f'%"{integration_filter}"%')

        if query.strip():
            base_query = """
                SELECT w.*, rank
                FROM workflows_fts fts
                JOIN workflows w ON w.id = fts.rowid
                WHERE workflows_fts MATCH ?
            """
            params.insert(0, query)
        else:
            base_query = """
                SELECT w.*, 0 as rank
                FROM workflows w
                WHERE 1=1
            """

        if where_conditions:
            base_query += " AND " + " AND ".join(where_conditions)

        count_query = f"SELECT COUNT(*) as total FROM ({base_query}) t"
        cursor = conn.execute(count_query, params)
        total = cursor.fetchone()["total"]

        if query.strip():
            base_query += " ORDER BY rank"
        else:
            base_query += " ORDER BY w.node_count DESC"

        base_query += f" LIMIT {limit} OFFSET {offset}"
        cursor = conn.execute(base_query, params)
        rows = cursor.fetchall()

        results = []
        for row in rows:
            workflow = dict(row)
            workflow["integrations"] = json.loads(workflow.get("integrations") or "[]")
            workflow["tags"] = json.loads(workflow.get("tags") or "[]")
            results.append(workflow)

        conn.close()
        return results, total

    def get_stats(self) -> Dict[str, Any]:
        """Get database statistics."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row

        cursor = conn.execute("SELECT COUNT(*) as total FROM workflows")
        total = cursor.fetchone()["total"]

        cursor = conn.execute("SELECT COUNT(*) as active FROM workflows WHERE active = 1")
        active = cursor.fetchone()["active"]

        cursor = conn.execute("SELECT trigger_type, COUNT(*) as count FROM workflows GROUP BY trigger_type")
        triggers = {row["trigger_type"]: row["count"] for row in cursor.fetchall()}

        cursor = conn.execute("SELECT complexity, COUNT(*) as count FROM workflows GROUP BY complexity")
        complexity = {row["complexity"]: row["count"] for row in cursor.fetchall()}

        cursor = conn.execute("SELECT SUM(node_count) as total_nodes FROM workflows")
        total_nodes = cursor.fetchone()["total_nodes"] or 0

        cursor = conn.execute("SELECT integrations FROM workflows WHERE integrations != '[]'")
        all_integrations = {}
        for row in cursor.fetchall():
            for integration in json.loads(row["integrations"]):
                all_integrations[integration] = all_integrations.get(integration, 0) + 1

        top_integrations = sorted(all_integrations.items(), key=lambda x: x[1], reverse=True)[:20]

        conn.close()

        return {
            "total": total,
            "active": active,
            "inactive": total - active,
            "triggers": triggers,
            "complexity": complexity,
            "total_nodes": total_nodes,
            "unique_integrations": len(all_integrations),
            "last_indexed": datetime.now().isoformat(),
            "top_integrations": [{"name": k, "count": v} for k, v in top_integrations],
        }

    def get_categories(self) -> List[str]:
        """Get all unique categories."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.execute("SELECT DISTINCT category FROM workflows ORDER BY category")
        categories = [row[0] for row in cursor.fetchall()]
        conn.close()
        return categories

    def get_integrations(self) -> List[Dict[str, Any]]:
        """Get all integrations with counts."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.execute("SELECT integrations FROM workflows WHERE integrations != '[]'")
        all_integrations = {}
        for row in cursor.fetchall():
            for integration in json.loads(row[0]):
                all_integrations[integration] = all_integrations.get(integration, 0) + 1
        conn.close()
        return sorted([{"name": k, "count": v} for k, v in all_integrations.items()], key=lambda x: x["count"], reverse=True)

    def get_workflow_by_filename(self, filename: str) -> Optional[Dict[str, Any]]:
        """Get a workflow by filename."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT * FROM workflows WHERE filename = ?", (filename,))
        row = cursor.fetchone()
        conn.close()
        if row:
            workflow = dict(row)
            workflow["integrations"] = json.loads(workflow.get("integrations") or "[]")
            workflow["tags"] = json.loads(workflow.get("tags") or "[]")
            return workflow
        return None

    def get_similar_workflows(self, filename: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Find similar workflows based on integrations."""
        workflow = self.get_workflow_by_filename(filename)
        if not workflow or not workflow.get("integrations"):
            return []

        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        
        # Find workflows with similar integrations
        integrations = workflow["integrations"]
        conditions = " OR ".join(["integrations LIKE ?" for _ in integrations])
        params = [f'%"{i}"%' for i in integrations]
        params.append(filename)
        
        query = f"""
            SELECT *, (
                SELECT COUNT(*) FROM json_each(integrations) 
                WHERE value IN ({','.join(['?' for _ in integrations])})
            ) as match_count
            FROM workflows 
            WHERE ({conditions}) AND filename != ?
            ORDER BY match_count DESC
            LIMIT {limit}
        """
        
        # Simplified version
        query = f"""
            SELECT * FROM workflows 
            WHERE ({conditions}) AND filename != ?
            ORDER BY node_count DESC
            LIMIT {limit}
        """
        
        cursor = conn.execute(query, params)
        results = []
        for row in cursor.fetchall():
            wf = dict(row)
            wf["integrations"] = json.loads(wf.get("integrations") or "[]")
            wf["tags"] = json.loads(wf.get("tags") or "[]")
            results.append(wf)
        conn.close()
        return results

    # Collection management
    def create_collection(self, name: str, description: str = "") -> Dict[str, Any]:
        """Create a new collection."""
        collection_id = str(uuid.uuid4())
        now = datetime.now().isoformat()
        conn = sqlite3.connect(self.db_path)
        conn.execute("""
            INSERT INTO user_collections (id, name, description, workflow_filenames, created_at, updated_at)
            VALUES (?, ?, ?, '[]', ?, ?)
        """, (collection_id, name, description, now, now))
        conn.commit()
        conn.close()
        return {"id": collection_id, "name": name, "description": description, "workflow_filenames": [], "created_at": now, "updated_at": now}

    def get_collections(self) -> List[Dict[str, Any]]:
        """Get all collections."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT * FROM user_collections ORDER BY updated_at DESC")
        collections = []
        for row in cursor.fetchall():
            c = dict(row)
            c["workflow_filenames"] = json.loads(c.get("workflow_filenames") or "[]")
            collections.append(c)
        conn.close()
        return collections

    def add_to_collection(self, collection_id: str, filename: str) -> bool:
        """Add workflow to collection."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT workflow_filenames FROM user_collections WHERE id = ?", (collection_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return False
        filenames = json.loads(row["workflow_filenames"] or "[]")
        if filename not in filenames:
            filenames.append(filename)
            conn.execute("UPDATE user_collections SET workflow_filenames = ?, updated_at = ? WHERE id = ?",
                        (json.dumps(filenames), datetime.now().isoformat(), collection_id))
            conn.commit()
        conn.close()
        return True

    def remove_from_collection(self, collection_id: str, filename: str) -> bool:
        """Remove workflow from collection."""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.execute("SELECT workflow_filenames FROM user_collections WHERE id = ?", (collection_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return False
        filenames = json.loads(row["workflow_filenames"] or "[]")
        if filename in filenames:
            filenames.remove(filename)
            conn.execute("UPDATE user_collections SET workflow_filenames = ?, updated_at = ? WHERE id = ?",
                        (json.dumps(filenames), datetime.now().isoformat(), collection_id))
            conn.commit()
        conn.close()
        return True

    def log_analytics(self, filename: str, event_type: str, event_data: Dict = None):
        """Log analytics event."""
        conn = sqlite3.connect(self.db_path)
        conn.execute("INSERT INTO workflow_analytics (filename, event_type, event_data) VALUES (?, ?, ?)",
                    (filename, event_type, json.dumps(event_data or {})))
        conn.commit()
        conn.close()


# Initialize database
db = WorkflowDatabase(DB_PATH)


# ==================== HELPER FUNCTIONS ====================

def check_rate_limit(client_ip: str) -> bool:
    """Check if client has exceeded rate limit."""
    current_time = time.time()
    rate_limit_storage[client_ip] = [
        ts for ts in rate_limit_storage[client_ip] if current_time - ts < 60
    ]
    if len(rate_limit_storage[client_ip]) >= MAX_REQUESTS_PER_MINUTE:
        return False
    rate_limit_storage[client_ip].append(current_time)
    return True


def validate_filename(filename: str) -> bool:
    """Validate filename to prevent path traversal."""
    decoded = filename
    for _ in range(3):
        try:
            decoded = urllib.parse.unquote(decoded, errors="strict")
        except:
            return False
    dangerous = ["..", "\\", "/", "\x00", "\n", "\r", "~", ":", "|", "<", ">", "*", "?", "$", ";", "&"]
    for d in dangerous:
        if d in decoded:
            return False
    if not re.match(r"^[a-zA-Z0-9_\-]+\.json$", decoded):
        return False
    return True


async def ai_search_workflows(query: str, max_results: int = 10) -> AISearchResponse:
    """Use Claude AI to interpret natural language queries and find workflows."""
    if not claude_client:
        # Fallback to keyword search
        workflows, total = db.search_workflows(query=query, limit=max_results)
        return AISearchResponse(
            query=query,
            ai_interpretation="AI search unavailable - using keyword search",
            suggested_keywords=[query],
            workflows=[WorkflowSummary(**w) for w in workflows],
            explanation=f"Found {total} workflows matching '{query}'",
            total_found=total
        )

    # Get sample workflows for context
    sample_workflows, _ = db.search_workflows(limit=100)
    integrations = db.get_integrations()[:50]
    categories = db.get_categories()[:30]

    system_prompt = f"""You are an expert n8n automation workflow assistant. You help users find the perfect automation workflows from a database of 4,000+ workflows.

Available integrations include: {', '.join([i['name'] for i in integrations[:30]])}
Available categories include: {', '.join(categories[:20])}

When the user describes what they want to automate, you should:
1. Interpret their intent clearly
2. Extract relevant keywords for searching
3. Explain what workflows would help them

Respond in JSON format with these fields:
- interpretation: A clear interpretation of what the user wants (1-2 sentences)
- keywords: Array of 3-5 search keywords/terms to find relevant workflows
- explanation: A helpful explanation of what kinds of workflows would help (2-3 sentences)"""

    try:
        response = claude_client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=500,
            system=system_prompt,
            messages=[{"role": "user", "content": f"I want to: {query}"}]
        )
        
        response_text = response.content[0].text
        
        # Parse JSON response
        try:
            # Try to extract JSON from response
            json_match = re.search(r'\{[^{}]*\}', response_text, re.DOTALL)
            if json_match:
                ai_response = json.loads(json_match.group())
            else:
                ai_response = json.loads(response_text)
        except json.JSONDecodeError:
            ai_response = {
                "interpretation": response_text[:200],
                "keywords": query.split()[:5],
                "explanation": "Based on your request, I found relevant workflows."
            }

        interpretation = ai_response.get("interpretation", query)
        keywords = ai_response.get("keywords", query.split()[:5])
        explanation = ai_response.get("explanation", "")

        # Search using extracted keywords
        search_query = " OR ".join(keywords[:3])
        workflows, total = db.search_workflows(query=search_query, limit=max_results)

        return AISearchResponse(
            query=query,
            ai_interpretation=interpretation,
            suggested_keywords=keywords,
            workflows=[WorkflowSummary(**w) for w in workflows],
            explanation=explanation,
            total_found=total
        )

    except Exception as e:
        print(f"AI search error: {e}")
        # Fallback to keyword search
        workflows, total = db.search_workflows(query=query, limit=max_results)
        return AISearchResponse(
            query=query,
            ai_interpretation=f"Using keyword search (AI temporarily unavailable)",
            suggested_keywords=[query],
            workflows=[WorkflowSummary(**w) for w in workflows],
            explanation=f"Found {total} workflows matching your query.",
            total_found=total
        )


def generate_mermaid_diagram(nodes: List[Dict], connections: Dict) -> str:
    """Generate Mermaid flowchart from workflow."""
    if not nodes:
        return "graph TD\n  Empty[No nodes in workflow]"

    mermaid_ids = {}
    for i, node in enumerate(nodes):
        mermaid_ids[node.get("name", f"Node {i}")] = f"node{i}"

    lines = ["graph TD"]
    
    for node in nodes:
        node_name = node.get("name", "Unnamed")
        node_id = mermaid_ids[node_name]
        node_type = node.get("type", "").replace("n8n-nodes-base.", "")
        
        if any(x in node_type.lower() for x in ["trigger", "webhook", "cron"]):
            style = "fill:#b3e0ff,stroke:#0066cc"
        elif any(x in node_type.lower() for x in ["if", "switch"]):
            style = "fill:#ffffb3,stroke:#e6e600"
        else:
            style = "fill:#d9d9d9,stroke:#666666"
        
        clean_name = node_name.replace('"', "'")
        clean_type = node_type.replace('"', "'")
        lines.append(f'  {node_id}["{clean_name}<br>({clean_type})"]')
        lines.append(f"  style {node_id} {style}")

    for source_name, source_conn in connections.items():
        if source_name not in mermaid_ids:
            continue
        if isinstance(source_conn, dict) and "main" in source_conn:
            for i, outputs in enumerate(source_conn["main"]):
                if not isinstance(outputs, list):
                    continue
                for conn in outputs:
                    if isinstance(conn, dict) and "node" in conn:
                        target = conn["node"]
                        if target in mermaid_ids:
                            lines.append(f"  {mermaid_ids[source_name]} --> {mermaid_ids[target]}")

    return "\n".join(lines)


# ==================== API ENDPOINTS ====================

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup."""
    try:
        stats = db.get_stats()
        if stats["total"] == 0:
            print("Database empty, indexing workflows...")
            db.index_all_workflows()
            stats = db.get_stats()
        print(f"Database ready: {stats['total']} workflows indexed")
    except Exception as e:
        print(f"Startup error: {e}")
        db.index_all_workflows()


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "message": "AI-Powered Automation Platform is running"}


@app.get("/api/stats", response_model=StatsResponse)
async def get_stats():
    """Get platform statistics."""
    stats = db.get_stats()
    return StatsResponse(**stats)


@app.get("/api/workflows", response_model=SearchResponse)
async def search_workflows(
    q: str = Query("", description="Search query"),
    trigger: str = Query("all", description="Trigger type filter"),
    complexity: str = Query("all", description="Complexity filter"),
    category: str = Query("all", description="Category filter"),
    integration: str = Query("all", description="Integration filter"),
    active_only: bool = Query(False, description="Active only"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
):
    """Search and filter workflows."""
    offset = (page - 1) * per_page
    workflows, total = db.search_workflows(
        query=q,
        trigger_filter=trigger,
        complexity_filter=complexity,
        category_filter=category,
        integration_filter=integration,
        active_only=active_only,
        limit=per_page,
        offset=offset,
    )
    
    return SearchResponse(
        workflows=[WorkflowSummary(**w) for w in workflows],
        total=total,
        page=page,
        per_page=per_page,
        pages=(total + per_page - 1) // per_page,
        query=q,
        filters={"trigger": trigger, "complexity": complexity, "category": category, "integration": integration, "active_only": active_only}
    )


@app.post("/api/ai-search", response_model=AISearchResponse)
async def ai_search(request: AISearchRequest):
    """AI-powered natural language workflow search."""
    return await ai_search_workflows(request.query, request.max_results)


@app.get("/api/workflows/{filename}")
async def get_workflow_detail(filename: str, request: Request):
    """Get workflow details and raw JSON."""
    if not validate_filename(filename):
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    workflow = db.get_workflow_by_filename(filename)
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    # Find and load raw JSON
    workflows_path = Path(WORKFLOWS_DIR)
    raw_json = None
    for subdir in workflows_path.iterdir():
        if subdir.is_dir():
            target_file = subdir / filename
            if target_file.exists():
                with open(target_file, "r", encoding="utf-8") as f:
                    raw_json = json.load(f)
                break
    
    # Log view event
    db.log_analytics(filename, "view")
    
    return {"metadata": workflow, "raw_json": raw_json}


@app.get("/api/workflows/{filename}/download")
async def download_workflow(filename: str, request: Request):
    """Download workflow JSON file."""
    if not validate_filename(filename):
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    workflows_path = Path(WORKFLOWS_DIR)
    for subdir in workflows_path.iterdir():
        if subdir.is_dir():
            target_file = subdir / filename
            if target_file.exists():
                db.log_analytics(filename, "download")
                return FileResponse(str(target_file), media_type="application/json", filename=filename)
    
    raise HTTPException(status_code=404, detail="Workflow not found")


@app.get("/api/workflows/{filename}/diagram")
async def get_workflow_diagram(filename: str):
    """Get Mermaid diagram for workflow."""
    if not validate_filename(filename):
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    workflows_path = Path(WORKFLOWS_DIR)
    for subdir in workflows_path.iterdir():
        if subdir.is_dir():
            target_file = subdir / filename
            if target_file.exists():
                with open(target_file, "r", encoding="utf-8") as f:
                    data = json.load(f)
                diagram = generate_mermaid_diagram(data.get("nodes", []), data.get("connections", {}))
                return {"diagram": diagram}
    
    raise HTTPException(status_code=404, detail="Workflow not found")


@app.get("/api/workflows/{filename}/similar")
async def get_similar_workflows(filename: str, limit: int = Query(5, ge=1, le=20)):
    """Get similar workflows based on integrations."""
    if not validate_filename(filename):
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    similar = db.get_similar_workflows(filename, limit)
    return {"similar_workflows": [WorkflowSummary(**w) for w in similar]}


@app.get("/api/categories")
async def get_categories():
    """Get all workflow categories."""
    return {"categories": db.get_categories()}


@app.get("/api/integrations")
async def get_integrations():
    """Get all integrations with counts."""
    return {"integrations": db.get_integrations()}


# Collection endpoints
@app.get("/api/collections")
async def get_collections():
    """Get all user collections."""
    return {"collections": db.get_collections()}


@app.post("/api/collections")
async def create_collection(name: str = Query(...), description: str = Query("")):
    """Create a new collection."""
    collection = db.create_collection(name, description)
    return {"collection": collection}


@app.post("/api/collections/{collection_id}/add")
async def add_to_collection(collection_id: str, filename: str = Query(...)):
    """Add workflow to collection."""
    if not validate_filename(filename):
        raise HTTPException(status_code=400, detail="Invalid filename")
    success = db.add_to_collection(collection_id, filename)
    if not success:
        raise HTTPException(status_code=404, detail="Collection not found")
    return {"success": True}


@app.post("/api/collections/{collection_id}/remove")
async def remove_from_collection(collection_id: str, filename: str = Query(...)):
    """Remove workflow from collection."""
    success = db.remove_from_collection(collection_id, filename)
    if not success:
        raise HTTPException(status_code=404, detail="Collection not found")
    return {"success": True}


@app.post("/api/workflows/compare")
async def compare_workflows(request: WorkflowCompareRequest):
    """Compare multiple workflows side by side."""
    workflows = []
    for filename in request.workflow_ids:
        if not validate_filename(filename):
            continue
        wf = db.get_workflow_by_filename(filename)
        if wf:
            workflows.append(wf)
    
    if len(workflows) < 2:
        raise HTTPException(status_code=400, detail="At least 2 valid workflows required")
    
    # Find common and unique integrations
    all_integrations = [set(w.get("integrations", [])) for w in workflows]
    common = set.intersection(*all_integrations) if all_integrations else set()
    
    return {
        "workflows": [WorkflowSummary(**w) for w in workflows],
        "comparison": {
            "common_integrations": list(common),
            "node_counts": [w.get("node_count", 0) for w in workflows],
            "complexities": [w.get("complexity", "unknown") for w in workflows],
        }
    }


@app.post("/api/reindex")
async def reindex_workflows(background_tasks: BackgroundTasks, force: bool = False):
    """Trigger workflow reindexing."""
    def run_indexing():
        db.index_all_workflows(force_reindex=force)
    background_tasks.add_task(run_indexing)
    return {"message": "Reindexing started in background"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)

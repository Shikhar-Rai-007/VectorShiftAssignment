# main.py — VectorShift pipeline backend (Part 4)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict, List
from collections import defaultdict, deque

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Pipeline(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]


def check_dag(nodes: List[Dict], edges: List[Dict]) -> bool:
    """Kahn's algorithm — returns True iff the graph is a DAG."""
    node_ids = {n["id"] for n in nodes}
    adj: Dict[str, List[str]] = defaultdict(list)
    in_deg: Dict[str, int] = {nid: 0 for nid in node_ids}

    for edge in edges:
        src, tgt = edge.get("source"), edge.get("target")
        print(f"Edge: {src} -> {tgt}, src_valid={src in node_ids}, tgt_valid={tgt in node_ids}")
        if src in node_ids and tgt in node_ids:
            adj[src].append(tgt)
            in_deg[tgt] += 1

    queue = deque(nid for nid, d in in_deg.items() if d == 0)
    visited = 0
    while queue:
        node = queue.popleft()
        visited += 1
        for nbr in adj[node]:
            in_deg[nbr] -= 1
            if in_deg[nbr] == 0:
                queue.append(nbr)

    return visited == len(node_ids)


@app.get("/")
def read_root():
    return {"Ping": "Pong"}


@app.post("/pipelines/parse")
def parse_pipeline(pipeline: Pipeline):
    print(pipeline.edges)
    return {
        "num_nodes": len(pipeline.nodes),
        "num_edges": len(pipeline.edges),
        "is_dag":    check_dag(pipeline.nodes, pipeline.edges),
    }

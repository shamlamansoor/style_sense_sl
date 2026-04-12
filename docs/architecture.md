# StyleSense SL Architecture

## System Overview

StyleSense SL is built as a modular consumer experience with a graph-backed recommendation engine. The solution composes:

- A React/Next.js frontend for user authentication, style profiling, and feed rendering.
- Firebase Authentication for secure login and user identity.
- Cloud Firestore as the transactional source of truth for users, items, and interaction events.
- Firebase Cloud Functions to translate Firestore events into Neo4j graph updates and to expose the recommendation endpoint.
- Neo4j as the graph database for relationship-aware matching operations.

## Agents / Modules

1. Data & Identity Agent
   - Manages `users/` and `items/` Firestore collections.
   - Syncs user preferences and item metadata into Neo4j.
   - Triggers graph updates via Firestore Cloud Functions.

2. UI / Interaction Agent
   - Provides login, style quiz, and recommendation feed.
   - Persists user preferences to Firestore.
   - Reads recommendations from the Cloud Functions API.

3. Personal Stylist Agent
   - Implements the Cypher query engine in `functions/src/index.js`.
   - Prioritizes items by style preference, geographic area, and like count.

## Neo4j Graph Schema

Nodes:
- `(:Person)` represents an app consumer.
- `(:Creator)` represents a designer or boutique.
- `(:Item)` represents a fashion product.
- `(:StyleTag)` represents style categories.

Relationships:
- `(:Person)-[:PREFERS]->(:StyleTag)`
- `(:Person)-[:LIKES]->(:Item)`
- `(:Item)-[:TAGGED_WITH]->(:StyleTag)`
- `(:Creator)-[:LISTS]->(:Item)`

## Recommendation Logic

The recommendation endpoint queries Neo4j using a graph traversal that:

- Finds a user's preferred style tags.
- Matches locally listed items with those tags.
- Orders results by item popularity in the graph.

Example Cypher pattern implemented in `functions/src/index.js`:

```
MATCH (u:Person {user_id: $userId})-[:PREFERS]->(t:StyleTag)
MATCH (t)<-[:TAGGED_WITH]-(i:Item)<-[:LISTS]-(c:Creator)
WHERE c.location_area = u.location_area
RETURN i, c
ORDER BY SIZE((i)<-[:LIKES]-()) DESC
LIMIT 10
```

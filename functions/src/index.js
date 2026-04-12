const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
const { runCypher } = require('./neo4jClient');

admin.initializeApp();
const db = admin.firestore();
const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

async function ensureStyleTags(session, styles) {
  const query = `UNWIND $styles AS label
MERGE (t:StyleTag {name: label})`;
  await runCypher(query, { styles });
}

async function syncPersonNode(userData) {
  const { user_id, email, displayName, location_area, stylePreferences = [], is_creator = false } = userData;
  const query = `MERGE (p:Person {user_id: $user_id})
  SET p.email = $email,
      p.name = $displayName,
      p.location_area = $location_area
  WITH p
  UNWIND $stylePreferences AS style
    MERGE (t:StyleTag {name: style})
    MERGE (p)-[:PREFERS]->(t)
  RETURN p`;
  await runCypher(query, { user_id, email, displayName, location_area, stylePreferences });
  if (is_creator) {
    await runCypher(`MERGE (c:Creator {creator_id: $user_id}) SET c.name = $displayName, c.location_area = $location_area`, { user_id, displayName, location_area });
  }
}

async function syncItemNode(itemData) {
  const {
    item_id,
    title,
    description,
    price,
    creatorId,
    location_area,
    styleTags = []
  } = itemData;

  const query = `MERGE (i:Item {item_id: $item_id})
  SET i.title = $title,
      i.description = $description,
      i.price = $price,
      i.location_area = $location_area
  WITH i
  MATCH (c:Creator {creator_id: $creatorId})
  MERGE (c)-[:LISTS]->(i)
  WITH i
  UNWIND $styleTags AS style
    MERGE (t:StyleTag {name: style})
    MERGE (i)-[:TAGGED_WITH]->(t)
  RETURN i`;

  await runCypher(query, { item_id, title, description, price, creatorId, location_area, styleTags });
}

async function syncLikeRelationship(userId, itemId) {
  const query = `MATCH (p:Person {user_id: $userId}), (i:Item {item_id: $itemId})
  MERGE (p)-[:LIKES]->(i)`;
  await runCypher(query, { userId, itemId });
}

async function getRecommendations(userId) {
  const query = `MATCH (u:Person {user_id: $userId})-[:PREFERS]->(t:StyleTag)
MATCH (t)<-[:TAGGED_WITH]-(i:Item)<-[:LISTS]-(c:Creator)
WHERE c.location_area = u.location_area
WITH i, c, size((i)<-[:LIKES]-()) AS likes
RETURN i, c, likes
ORDER BY likes DESC, i.title ASC
LIMIT 10`;

  const result = await runCypher(query, { userId });
  return result.records.map((record) => {
    const item = record.get('i').properties;
    const creator = record.get('c').properties;
    return {
      ...item,
      creator,
      likes: record.get('likes').toNumber?.() ?? record.get('likes')
    };
  });
}

app.post('/recommend', async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  try {
    const items = await getRecommendations(userId);
    return res.json({ items });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.post('/syncUser', async (req, res) => {
  try {
    await syncPersonNode(req.body);
    return res.json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.post('/syncItem', async (req, res) => {
  try {
    await syncItemNode(req.body);
    return res.json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.post('/syncLike', async (req, res) => {
  const { userId, itemId } = req.body;
  if (!userId || !itemId) {
    return res.status(400).json({ error: 'userId and itemId are required' });
  }

  try {
    await syncLikeRelationship(userId, itemId);
    return res.json({ success: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

exports.api = functions.https.onRequest(app);

exports.onUserCreate = functions.firestore.document('users/{uid}').onCreate(async (snap) => {
  const userData = snap.data();
  await syncPersonNode(userData);
});

exports.onItemCreate = functions.firestore.document('items/{itemId}').onCreate(async (snap) => {
  const itemData = snap.data();
  await syncItemNode(itemData);
});

exports.onUserLike = functions.firestore.document('users/{uid}/likes/{itemId}').onCreate(async (snap, context) => {
  const { uid, itemId } = context.params;
  await syncLikeRelationship(uid, itemId);
});

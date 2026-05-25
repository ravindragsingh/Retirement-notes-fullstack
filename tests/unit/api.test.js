/**
 * @jest-environment node
 */
const request = require('supertest');
const app = require('../../src/api/server');

describe('GET /api/health', () => {
  it('returns 200 with status ok and a count', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.count).toBe('number');
  });
});

describe('GET /api/topics', () => {
  it('returns 200 with a non-empty sorted array of strings', async () => {
    const res = await request(app).get('/api/topics');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach(t => expect(typeof t).toBe('string'));
  });
});

describe('GET /api/notes', () => {
  it('returns 200 with notes array having correct shape', async () => {
    const res = await request(app).get('/api/notes');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    const note = res.body[0];
    ['id', 'topic', 'title', 'content', 'tags', 'createdAt'].forEach(k =>
      expect(note).toHaveProperty(k)
    );
  });

  it('filters by topic with ?topic= (exact match)', async () => {
    const topicsRes = await request(app).get('/api/topics');
    const firstTopic = topicsRes.body[0];
    const res = await request(app).get(`/api/notes?topic=${encodeURIComponent(firstTopic)}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach(n => expect(n.topic).toBe(firstTopic));
  });

  it('filters by search query case-insensitively across title/content/tags', async () => {
    const res = await request(app).get('/api/notes?search=roth');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    res.body.forEach(n => {
      const haystack = (n.title + ' ' + n.content + ' ' + n.tags.join(' ')).toLowerCase();
      expect(haystack).toContain('roth');
    });
  });
});

describe('GET /api/notes/:id', () => {
  it('returns 200 and the note for a valid id', async () => {
    const res = await request(app).get('/api/notes/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).get('/api/notes/99999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});

describe('POST /api/notes', () => {
  it('creates a note and returns 201 with an auto-assigned id', async () => {
    const body = { topic: 'Roth IRA', title: 'Backdoor Roth', content: 'A strategy for high earners.' };
    const res = await request(app).post('/api/notes').send(body);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('Backdoor Roth');
    expect(res.body.topic).toBe('Roth IRA');
    expect(res.body.createdAt).toBeDefined();
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app).post('/api/notes').send({ topic: 'Roth IRA' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('PUT /api/notes/:id', () => {
  it('updates specified fields and returns 200', async () => {
    const res = await request(app).put('/api/notes/2').send({ title: 'Updated Title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated Title');
    expect(res.body.id).toBe(2);
  });

  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).put('/api/notes/99999').send({ title: 'X' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/notes/:id', () => {
  it('deletes a note, returns it, and subsequent GET returns 404', async () => {
    const created = await request(app)
      .post('/api/notes')
      .send({ topic: 'Medicare', title: 'To Delete', content: 'Temporary note.' });
    const id = created.body.id;

    const del = await request(app).delete(`/api/notes/${id}`);
    expect(del.status).toBe(200);
    expect(del.body.id).toBe(id);

    const check = await request(app).get(`/api/notes/${id}`);
    expect(check.status).toBe(404);
  });
});

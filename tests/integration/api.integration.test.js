// Integration tests — run after both API and frontend are fully built
describe('API CRUD lifecycle', () => {
  test.todo('Full create → read → update → delete cycle through REST API');
});

describe('Frontend rendering (requires running app at http://localhost:3000)', () => {
  test.todo('Frontend loads and displays notes grouped by topic');
  test.todo('Topic filter in UI shows only matching notes');
  test.todo('Search bar narrows results in real time');
});

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockNotes = [
  { id: 1, topic: '401(k)', title: 'Contribution Limits', content: 'Max $23,000 in 2024.', tags: ['401k'], createdAt: '2024-01-15T09:00:00.000Z' },
  { id: 2, topic: '401(k)', title: 'Employer Match', content: 'Common formula is 50% up to 6%.', tags: ['match'], createdAt: '2024-02-20T10:00:00.000Z' },
  { id: 3, topic: 'Roth IRA', title: 'Tax-Free Growth', content: 'Qualified withdrawals are tax-free.', tags: ['roth'], createdAt: '2024-07-04T12:00:00.000Z' },
];

// Components are created by Frontend Dev — tests run after src/components/ is populated
describe('NoteCard', () => {
  it('renders title and topic', async () => {
    const { NoteCard } = await import('../../src/components/NoteCard');
    render(<NoteCard note={mockNotes[0]} />);
    expect(screen.getByText('Contribution Limits')).toBeInTheDocument();
    expect(screen.getByText('401(k)')).toBeInTheDocument();
  });
});

describe('TopicGroup', () => {
  it('renders topic heading and all notes in the group', async () => {
    const { TopicGroup } = await import('../../src/components/TopicGroup');
    const topicNotes = mockNotes.filter(n => n.topic === '401(k)');
    render(<TopicGroup topic="401(k)" notes={topicNotes} />);
    expect(screen.getByRole('heading', { name: '401(k)' })).toBeInTheDocument();
    expect(screen.getByText('Contribution Limits')).toBeInTheDocument();
    expect(screen.getByText('Employer Match')).toBeInTheDocument();
  });
});

describe('NotesList', () => {
  it('renders notes grouped by topic with one section per topic', async () => {
    const { NotesList } = await import('../../src/components/NotesList');
    render(<NotesList notes={mockNotes} />);
    expect(screen.getByRole('heading', { name: '401(k)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Roth IRA' })).toBeInTheDocument();
  });
});

describe('App', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('shows a loading state before fetch resolves', async () => {
    global.fetch.mockImplementation(() => new Promise(() => {}));
    const { default: App } = await import('../../src/components/App');
    render(<App />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('shows notes grouped by topic after fetch resolves', async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, json: async () => mockNotes });
    const { default: App } = await import('../../src/components/App');
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '401(k)' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Roth IRA' })).toBeInTheDocument();
    });
  });

  it('shows an error message when fetch fails', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    const { default: App } = await import('../../src/components/App');
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/error|failed|unable/i)).toBeInTheDocument();
    });
  });
});

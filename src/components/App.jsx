import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import TopicPage from '../pages/TopicPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/topics/:topic" element={<TopicPage />} />
      </Routes>
    </BrowserRouter>
  );
}

const mongoose = require('mongoose');
const Session = require('../models/Session');
const Response = require('../models/Response');

const sessionCache = new Map();
const responseCache = new Map();

const isDbConnected = () => mongoose.connection.readyState === 1;

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const saveSession = async (sessionData) => {
  if (isDbConnected()) {
    const session = new Session(sessionData);
    return session.save();
  }

  const sessionId = sessionData._id || generateId();
  const stored = {
    ...sessionData,
    _id: sessionId,
    id: sessionId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  sessionCache.set(sessionId, stored);
  return stored;
};

const findSessionById = async (sessionId) => {
  if (isDbConnected()) {
    return Session.findById(sessionId);
  }
  return sessionCache.get(sessionId) || null;
};

const updateSession = async (sessionId, updateData) => {
  if (isDbConnected()) {
    return Session.findByIdAndUpdate(sessionId, updateData, { new: true });
  }

  const existing = sessionCache.get(sessionId);
  if (!existing) return null;

  const updated = {
    ...existing,
    ...updateData,
    updatedAt: new Date(),
  };
  sessionCache.set(sessionId, updated);
  return updated;
};

const insertResponses = async (responses) => {
  if (isDbConnected()) {
    return Response.insertMany(responses);
  }

  const saved = responses.map((response) => {
    const responseId = response._id || generateId();
    const stored = {
      ...response,
      _id: responseId,
      id: responseId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    responseCache.set(responseId, stored);
    return stored;
  });

  return saved;
};

const findResponses = async (filter) => {
  if (isDbConnected()) {
    return Response.find(filter);
  }

  return Array.from(responseCache.values()).filter((response) => {
    return Object.entries(filter).every(
      ([key, value]) => response[key] === value
    );
  });
};

module.exports = {
  isDbConnected,
  saveSession,
  findSessionById,
  updateSession,
  insertResponses,
  findResponses,
};
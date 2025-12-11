// src/api/quizzes.js
import api from './axios'

export function fetchQuizzes(){
  return api.get('quizzes/').then(r => r.data)
}

export function startAttempt(quizId){
  return api.post(`quizzes/${quizId}/start/`).then(r => r.data)
}

export function resumeAttempt(attemptId){
  return api.get(`attempts/${attemptId}/`).then(r => r.data)
}

export function submitAnswer(attemptId, payload){
  return api.post(`attempts/${attemptId}/answer/`, payload).then(r => r.data)
}

export function uploadNotes(file){
  const fd = new FormData()
  fd.append('file', file)
  return api.post('generate/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
}

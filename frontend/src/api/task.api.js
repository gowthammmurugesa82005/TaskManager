import axios from './axiosInstance';

export const getTasksApi = (params) => {
  return axios.get('/tasks', { params });
};

export const createTaskApi = (data) => {
  return axios.post('/tasks', data);
};

export const updateTaskApi = (id, data) => {
  return axios.put(`/tasks/${id}`, data);
};

export const deleteTaskApi = (id) => {
  return axios.delete(`/tasks/${id}`);
};
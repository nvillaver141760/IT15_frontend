// Data Service — now calls real Laravel API instead of mock data
import { programsApi, subjectsApi, dashboardApi } from './api';

/**
 * Fetch all programs (with optional filters)
 */
export const getProgramsData = async (params = {}) => {
  const res = await programsApi.getAll(params);
  return res.data || [];
};

/**
 * Fetch all subjects (with optional filters)
 */
export const getSubjectsData = async (params = {}) => {
  const res = await subjectsApi.getAll(params);
  return res.data || [];
};

/**
 * Fetch single program by ID
 */
export const getProgramById = async (id) => {
  const res = await programsApi.getById(id);
  return res.data || null;
};

/**
 * Fetch single subject by ID
 */
export const getSubjectById = async (id) => {
  const res = await subjectsApi.getById(id);
  return res.data || null;
};

/**
 * Filter programs by status
 */
export const filterProgramsByStatus = async (status) => {
  return getProgramsData({ status });
};

/**
 * Search programs by code or name
 */
export const searchPrograms = async (searchTerm) => {
  return getProgramsData({ search: searchTerm });
};

/**
 * Search subjects by code or title
 */
export const searchSubjects = async (searchTerm) => {
  return getSubjectsData({ search: searchTerm });
};

/**
 * Fetch dashboard stats
 */
export const getDashboardStats = async () => {
  const res = await dashboardApi.getStats();
  return res.data || null;
};

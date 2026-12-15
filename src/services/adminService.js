const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseResponse = async (response) => {
  let data;

  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Unexpected server response");
  }

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong");
  }

  return data;
};

const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

const buildQuery = (params = {}) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
};

export const getAdminDashboard = async (token) => {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const getUsers = async (token, { page = 1, limit = 10, search = "", role = "" } = {}) => {
  const response = await fetch(
    `${API_BASE_URL}/admin/users${buildQuery({ page, limit, search, role })}`,
    { method: "GET", headers: authHeaders(token) }
  );

  return parseResponse(response);
};

export const getUserById = async (userId, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const deleteUser = async (userId, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const getBooks = async (token, { page = 1, limit = 10, search = "", status = "" } = {}) => {
  const response = await fetch(
    `${API_BASE_URL}/admin/books${buildQuery({ page, limit, search, status })}`,
    { method: "GET", headers: authHeaders(token) }
  );

  return parseResponse(response);
};

export const getBookById = async (bookId, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/books/${bookId}`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const deleteBookAdmin = async (bookId, token) => {
  const response = await fetch(`${API_BASE_URL}/admin/books/${bookId}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const getAnalytics = async (token) => {
  const response = await fetch(`${API_BASE_URL}/admin/analytics`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const getAiUsage = async (token) => {
  const response = await fetch(`${API_BASE_URL}/admin/ai-usage`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};

export const getReports = async (token) => {
  const response = await fetch(`${API_BASE_URL}/admin/reports`, {
    method: "GET",
    headers: authHeaders(token),
  });

  return parseResponse(response);
};